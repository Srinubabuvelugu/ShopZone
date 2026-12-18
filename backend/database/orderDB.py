from database.connection import DatabaseConnection


# Every method returns (data or message, http status code)
class OrderQueries:

    # Create an order from the user's cart. Stock, order, address, payment and
    # cart are all changed in one transaction, so it is all saved or none of it.
    @staticmethod
    def placeOrder(userid:int, address:str, payment_method:str,
                   razorpay_id:str=None, paid_amount:int=None):
        db_config = cursor = None
        try:
            db_config = DatabaseConnection()
            cursor = db_config.cursor()

            query = """select c.productid, c.quantity, p.productname, p.price, p.stock,
                        (p.price * c.quantity) as subtotal
                        from cart c inner join products p on c.productid = p.productid
                        where c.userid = %s for update"""
            cursor.execute(query, (userid, ))
            cart_items = cursor.fetchall()

            # the same online payment must never create two orders
            if razorpay_id:
                cursor.execute("""select orderid, amount from payments
                                where razorpay_id = %s for update""", (razorpay_id, ))
                payment = cursor.fetchone()
                if payment:
                    return ({'orderid': payment['orderid'],
                             'total_amount': payment['amount']}, 200)

            if not cart_items:
                return ("Cart is empty", 400)

            for item in cart_items:
                if item['quantity'] < 1:
                    return (f"Invalid quantity for {item['productname']}", 400)
                if item['stock'] < item['quantity']:
                    return (f"Only {item['stock']} left in stock for {item['productname']}", 400)
            total = sum(item['subtotal'] for item in cart_items)

            # paid amount is in paise
            if paid_amount is not None and int(total * 100) != paid_amount:
                return ("Cart changed after the payment was started", 409)

            for item in cart_items:
                cursor.execute("update products set stock = stock - %s where productid = %s",
                               (item['quantity'], item['productid']))

            cursor.execute("""insert into orders(userid, status, itemscount, payment_method, totalamount)
                            values (%s, 'ordered', %s, %s, %s) returning orderid""",
                           (userid, len(cart_items), payment_method, total))
            orderid = cursor.fetchone()['orderid']

            for item in cart_items:
                cursor.execute("""insert into order_details(orderid, productid, price, quantity)
                                values (%s, %s, %s, %s)""",
                               (orderid, item['productid'], item['price'], item['quantity']))

            cursor.execute("insert into order_addresses(orderid, address) values (%s, %s)",
                           (orderid, address))
            cursor.execute("""insert into payments(orderid, userid, razorpay_id, status, amount)
                            values (%s, %s, %s, %s, %s)""",
                           (orderid, userid, razorpay_id,
                            'success' if razorpay_id else 'pending', total))
            cursor.execute("delete from cart where userid = %s", (userid, ))

            db_config.commit()
            return ({'orderid': orderid, 'total_amount': total}, 201)
        except Exception as e:
            return (f"Something wrong in database/orderDB.OrderQueries.placeOrder():{e}", 500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()

    # All orders (admin), or only one user's orders when userid is given
    @staticmethod
    def getOrders(userid:int=None):
        db_config = cursor = None
        try:
            db_config = DatabaseConnection()
            cursor = db_config.cursor()
            query = """select o.*, u.username, u.email,
                        (select pay.status from payments pay where pay.orderid = o.orderid
                         order by pay.paymentid desc limit 1) as payment_status
                        from orders o inner join users u on o.userid = u.userid"""
            values = []
            if userid:
                query += " where o.userid = %s"
                values.append(userid)
            query += " order by o.orderid desc"
            cursor.execute(query, values)
            return (cursor.fetchall(), 200)
        except Exception as e:
            return (f"Something wrong in database/orderDB.OrderQueries.getOrders():{e}", 500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()

    # One order with its address and items
    @staticmethod
    def getOrder(orderid:int, userid:int=None):
        db_config = cursor = None
        try:
            db_config = DatabaseConnection()
            cursor = db_config.cursor()
            query = """select o.*, u.username, u.email, a.address,
                        (select pay.status from payments pay where pay.orderid = o.orderid
                         order by pay.paymentid desc limit 1) as payment_status
                        from orders o inner join users u on o.userid = u.userid
                        left join order_addresses a on a.orderid = o.orderid
                        where o.orderid = %s"""
            values = [orderid]
            if userid:
                query += " and o.userid = %s"
                values.append(userid)
            cursor.execute(query, values)
            order = cursor.fetchone()
            if not order:
                return ("Order not found", 404)

            cursor.execute("""select d.productid, d.price, d.quantity, d.subtotal,
                            p.productname, p.filename
                            from order_details d inner join products p on d.productid = p.productid
                            where d.orderid = %s""", (orderid, ))
            order['items'] = cursor.fetchall()
            return (order, 200)
        except Exception as e:
            return (f"Something wrong in database/orderDB.OrderQueries.getOrder():{e}", 500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()

    # Change order status. Cancelling puts the items back in stock.
    @staticmethod
    def updateStatus(orderid:int, status:str):
        db_config = cursor = None
        try:
            db_config = DatabaseConnection()
            cursor = db_config.cursor()
            cursor.execute("select status, payment_method from orders where orderid = %s for update",
                           (orderid, ))
            order = cursor.fetchone()
            if not order:
                return ("Order not found", 404)
            if order['status'] in ('delivered', 'cancelled'):
                return (f"Order is already {order['status']}", 400)

            cursor.execute("""update orders set status = %s,
                            delivered_date = case when %s = 'delivered'
                                             then current_date else null end
                            where orderid = %s""", (status, status, orderid))
            if status == 'cancelled':
                cursor.execute("""update products p
                                set stock = p.stock + d.quantity
                                from order_details d
                                where p.productid = d.productid
                                and d.orderid = %s""", (orderid, ))
            # cash is collected on delivery
            if status == 'delivered' and order['payment_method'] == 'cash':
                cursor.execute("update payments set status = 'success' where orderid = %s",
                               (orderid, ))
            db_config.commit()
            return ("Order status updated", 200)
        except Exception as e:
            return (f"Something wrong in database/orderDB.OrderQueries.updateStatus():{e}", 500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()

    @staticmethod
    def getUsers():
        db_config = cursor = None
        try:
            db_config = DatabaseConnection()
            cursor = db_config.cursor()
            cursor.execute("""select u.userid, u.username, u.email, u.phone, u.role, u.created_at,
                            (select count(*) from orders o where o.userid = u.userid) as total_orders
                            from users u order by u.userid""")
            return (cursor.fetchall(), 200)
        except Exception as e:
            return (f"Something wrong in database/orderDB.OrderQueries.getUsers():{e}", 500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()

    # Real numbers for the admin dashboard
    @staticmethod
    def getStats():
        db_config = cursor = None
        try:
            db_config = DatabaseConnection()
            cursor = db_config.cursor()
            cursor.execute("""select
                (select count(*) from products) as total_products,
                (select count(*) from users where role = 'user') as total_users,
                (select count(*) from orders) as total_orders,
                (select coalesce(sum(totalamount), 0) from orders
                 where status <> 'cancelled') as total_amount""")
            return (cursor.fetchone(), 200)
        except Exception as e:
            return (f"Something wrong in database/orderDB.OrderQueries.getStats():{e}", 500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()

from database.connection import DatabaseConnection

class UserQueries:
    @staticmethod
    def addToCart(productid:int, userid:int, quantity:int=1):
        db_config = cursor = None
        try:
            db_config =  DatabaseConnection()
            cursor = db_config.cursor()
            query = """update cart set quantity = quantity + %s 
            where userid = %s and productid = %s"""
            cursor.execute(query, (quantity, userid, productid))
            # changed rows count
            updated_rows_count = cursor.rowcount
            if updated_rows_count:
                db_config.commit()
                return "cart item quantity updated"
            
            query = """insert into cart(productid, userid, quantity)
                        values(%s, %s, %s);"""
            cursor.execute(query, (productid, userid, quantity))
            db_config.commit()
            return "Item added to cart"

        except Exception as e:
            return f"Somethig wrong in \
            database/userDB.UserQueries.addToCart():{e}"
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()


    # view cart
    @staticmethod
    def cart(userid:int):
        db_config = cursor = None
        try:
            db_config =  DatabaseConnection()
            cursor = db_config.cursor()
            query = """select c.cartid, c.productid, p.productname, p.price, c.quantity,
            (p.price * c.quantity) as subtotal from cart c
            inner join products p
            on c.productid = p.productid
            where c.userid = %s;"""
            cursor.execute(query, (userid, ))
            cart_items = cursor.fetchall() or []
            return cart_items

        except Exception as e:
            return f"Somethig wrong in \
            database/userDB.UserQueries.cart():{e}"
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()

    # Remove cart item
    @staticmethod
    def removeCartItem(cartid:int, userid:int):
        db_config = cursor = None
        try:
            db_config =  DatabaseConnection()
            cursor = db_config.cursor()
            query = """delete from cart where cartid = %s and userid = %s"""
            cursor.execute(query, (cartid,userid))
            db_config.commit()
            return ("Cart item removed", 204) if cursor.rowcount else ("Cart Id not found", 404)

        except Exception as e:
            return (f"Somethig wrong in \
                database/userDB.UserQueries.removeCartItem():{e}",500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()

    # update cart item quantity
    @staticmethod
    def updateCartItemQuantity(cartid:int, quantity:int, userid:int):
        db_config = cursor = None
        try:
            db_config =  DatabaseConnection()
            cursor = db_config.cursor()
            query = """update cart set quantity = %s where cartid = %s and userid = %s"""
            cursor.execute(query, (quantity, cartid, userid))
            db_config.commit()

            return ("Cart item Quantity updated", 200) if cursor.rowcount else ("Cart Id not found", 404)

        except Exception as e:
            return (f"Somethig wrong in \
            database/userDB.UserQueries.updateCartItemQuantity():{e}", 500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()


    # create order
    @staticmethod
    def createOrder(userid:int, address:str, payment_method:str, razorpay_id:str=None):
        db_config = cursor = None
        try:
            db_config =  DatabaseConnection()
            cursor = db_config.cursor()

            query = """select c.cartid, c.productid, p.productname, p.price, c.quantity,p.stock,
            (p.price * c.quantity) as subtotal from cart c
            inner join products p
            on c.productid = p.productid
            where c.userid = %s FOR UPDATE;"""

            cursor.execute(query, (userid, ))
            cart_items = cursor.fetchall() or []

            if not cart_items:
                return ("Cart is empty", 400)
            # check each item stock avialability
            total = 0
            for item in cart_items:
                if item['stock'] < item['quantity']:
                    return (f"{item['productname']} stock is low \
                             and current avaliable:{item['stock']}", 400)
                total += item['subtotal']
            # REDUCE EACH PRODUCT STOCK 

            for item in cart_items:
                query = "update products set stock = stock - %s where productid = %s"
                cursor.execute(query, (item['quantity'], item['productid']))
            # create order record
            query = """insert into orders(userid, status, itemscount, payment_method, totalamount)
                        values(%s, %s, %s, %s, %s) returning orderid;"""
            cursor.execute(query, (userid, "ordered", len(cart_items), payment_method, total))

            order_id = cursor.fetchone()['orderid']
            # add items to order details table
            for item in cart_items:
                query = """insert into order_details(orderid, productid, price, quantity)
                            values (%s, %s, %s, %s);"""
                cursor.execute(query, (order_id, item['productid'], item['price'], item['quantity']))

            # clear cart
            query = "delete from cart where userid = %s;"
            cursor.execute(query, (userid, ))

            db_config.commit()
            return ({"orderid": order_id,
                    "total_amount":total,
                    'razorpayid':razorpay_id}, 200)
        except Exception as e:
            return (f"Somethig wrong in \
            database/userDB.UserQueries.createOrder():{e}", 500)
        finally:
            if cursor: cursor.close()
            if db_config: db_config.close()
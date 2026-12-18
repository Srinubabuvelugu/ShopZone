from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

GREEN = colors.HexColor('#0d3b2e')
GREY = colors.HexColor('#5d6b66')
LINE = colors.HexColor('#d9e0dd')

NORMAL = ParagraphStyle('normal', fontName='Helvetica', fontSize=10, leading=15)
RIGHT = ParagraphStyle('right', parent=NORMAL, alignment=TA_RIGHT)
HEAD = ParagraphStyle('head', parent=NORMAL, fontName='Helvetica-Bold', textColor=colors.white)
HEAD_RIGHT = ParagraphStyle('head_right', parent=HEAD, alignment=TA_RIGHT)
BRAND = ParagraphStyle('brand', fontName='Helvetica-Bold', fontSize=22, leading=26, textColor=GREEN)
TITLE = ParagraphStyle('title', parent=BRAND, alignment=TA_RIGHT)
TOTAL = ParagraphStyle('total', fontName='Helvetica-Bold', fontSize=13, leading=18, alignment=TA_RIGHT)
NOTE = ParagraphStyle('note', parent=NORMAL, textColor=GREY, fontSize=9)


# The built-in PDF fonts have no rupee symbol, so use Rs.
def money(amount):
    return f"Rs. {amount:,.2f}"


def payment_text(order):
    if order['payment_method'] == 'online':
        return 'Paid online'
    if order['payment_status'] == 'success':
        return 'Cash on delivery, paid'
    if order['status'] == 'cancelled':
        return 'Cash on delivery, not collected'
    return 'Cash on delivery, to be paid'


# order: result of OrderQueries.getOrder(). Returns the PDF as BytesIO.
def create_invoice(order):
    # escape: user text must not be read as PDF markup
    def text(value, style=NORMAL):
        return Paragraph(escape(str(value)), style)

    def label(name, value):
        return Paragraph(f"<font color='#5d6b66'>{name}</font><br/>{escape(str(value))}", NORMAL)

    buffer = BytesIO()
    number = f"INV-{order['orderid']:05d}"
    doc = SimpleDocTemplate(buffer, pagesize=A4, title=f"Invoice {number}", author='ShopZone',
                            leftMargin=18*mm, rightMargin=18*mm, topMargin=18*mm, bottomMargin=18*mm)
    width = doc.width
    plain = TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'),
                        ('LEFTPADDING', (0, 0), (-1, -1), 6),
                        ('RIGHTPADDING', (0, 0), (-1, -1), 6)])

    parts = [
        Table([[text('ShopZone', BRAND), text('INVOICE', TITLE)]], colWidths=[width/2]*2, style=plain),
        Spacer(1, 8*mm),
        Table([[label('Invoice number', number),
                label('Order date', order['orderedtime'].strftime('%d %b %Y')),
                label('Order status', order['status'].capitalize()),
                label('Payment', payment_text(order))]], colWidths=[width/4]*4, style=plain),
        Spacer(1, 5*mm),
        label('Deliver to', order['address'] or order['username']),
        label('Email', order['email']),
        Spacer(1, 8*mm),
    ]

    rows = [[text('Product', HEAD), text('Price', HEAD_RIGHT),
             text('Qty', HEAD_RIGHT), text('Amount', HEAD_RIGHT)]]
    for item in order['items']:
        rows.append([text(item['productname']), text(money(item['price']), RIGHT),
                     text(item['quantity'], RIGHT), text(money(item['subtotal']), RIGHT)])
    items = Table(rows, colWidths=[width*0.46, width*0.2, width*0.12, width*0.22], repeatRows=1)
    items.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), GREEN),
                               ('LINEBELOW', (0, 1), (-1, -1), 0.5, LINE),
                               ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                               ('TOPPADDING', (0, 0), (-1, -1), 7),
                               ('BOTTOMPADDING', (0, 0), (-1, -1), 7)]))
    parts += [items, Spacer(1, 5*mm),
              text(f"Total: {money(order['totalamount'])}", TOTAL),
              Spacer(1, 12*mm),
              text('Thank you for shopping with ShopZone. This invoice is computer generated '
                   'and needs no signature.', NOTE)]

    doc.build(parts)
    buffer.seek(0)
    return buffer

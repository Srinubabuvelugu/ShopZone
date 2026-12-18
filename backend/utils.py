
import bcrypt

def generateHashPassword(password:str):
    password = bcrypt.hashpw(password=password.encode('utf-8'),
                             salt=bcrypt.gensalt())
    # bcrypt gives bytes; the database column is text, so store it as text
    return password.decode('utf-8')

def verifyHashPassword(hash_password:str, password:str):
    status = bcrypt.checkpw(password=password.encode('utf-8'),
                        hashed_password=hash_password.encode('utf-8'))
    return status

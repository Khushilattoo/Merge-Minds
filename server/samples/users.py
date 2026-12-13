import sqlite3

DB_PASSWORD = "supersecret"

def find_user(name):
    conn = sqlite3.connect("app.db")
    query = "SELECT * FROM users WHERE name = '" + name + "'"
    return conn.execute(query).fetchall()

def parse_number(text):
    try:
        return int(text)
    except:
        pass

def has_match(a, b):
    for x in a:
        for y in b:
            if x == y:
                return True
    return False

def check(value):
    if value == None:
        return "empty"
    return value

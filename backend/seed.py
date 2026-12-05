"""Reset the database to seed data (used by `npm run seed`)."""
from app.db import engine, metadata, init_db, _seed, products_table, categories_table, grades_table, order_lines_table, orders_table

def reset() -> None:
    metadata.create_all(engine)
    with engine.connect() as conn:
        conn.execute(order_lines_table.delete())
        conn.execute(orders_table.delete())
        conn.execute(products_table.delete())
        conn.execute(categories_table.delete())
        conn.execute(grades_table.delete())
        _seed(conn)
        conn.commit()
    print("Database reset to seed data.")

if __name__ == "__main__":
    reset()

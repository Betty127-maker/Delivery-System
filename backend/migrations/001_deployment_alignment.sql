BEGIN;

-- Widen columns to match the API's accepted input and monetary limits.
ALTER TABLE users
    ALTER COLUMN full_name TYPE VARCHAR(150),
    ALTER COLUMN email TYPE VARCHAR(254);

ALTER TABLE orders
    ALTER COLUMN total_amount TYPE NUMERIC(14, 2),
    ALTER COLUMN status SET DEFAULT 'confirmed';

ALTER TABLE order_items
    ALTER COLUMN line_total TYPE NUMERIC(12, 2);

-- Abort without changing the database if duplicate product pairs need review.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM products
        GROUP BY name, category
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Duplicate product name/category pairs exist; resolve them before applying this migration.';
    END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS products_name_category_unique
    ON products (name, category);

COMMIT;
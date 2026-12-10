
INSERT INTO products (name, category, price, is_active)
VALUES

-- CHOCOLATES
('Dairy Milk', 'Chocolate', 25.00, TRUE),
('KitKat', 'Chocolate', 15.00, TRUE),
('Bar One', 'Chocolate', 18.00, TRUE),
('Aero', 'Chocolate', 20.00, TRUE),
('Lunch Bar', 'Chocolate', 18.00, TRUE),
('Tex', 'Chocolate', 15.00, TRUE),
('Smarties', 'Chocolate', 12.00, TRUE),
('M&Ms', 'Chocolate', 20.00, TRUE),

-- GUMMIES
('Gummy Bears', 'Gummies', 15.00, TRUE),
('Gummy Worms', 'Gummies', 15.00, TRUE),
('Jelly Babies', 'Gummies', 15.00, TRUE),
('Wine Gums', 'Gummies', 18.00, TRUE),
('Fruit Jellies', 'Gummies', 15.00, TRUE),

-- LOLLIPOPS
('Chupa Chups', 'Lollipops', 8.00, TRUE),
('Rainbow Lollipops', 'Lollipops', 10.00, TRUE),
('Heart Lollipops', 'Lollipops', 8.00, TRUE),

-- MARSHMALLOWS
('Pink Marshmallows', 'Marshmallows', 15.00, TRUE),
('White Marshmallows', 'Marshmallows', 15.00, TRUE),
('Mini Marshmallows', 'Marshmallows', 18.00, TRUE),

-- HARD CANDIES
('Peppermint Sweets', 'Hard Candy', 12.00, TRUE),
('Fruit Drops', 'Hard Candy', 12.00, TRUE),
('Butterscotch Sweets', 'Hard Candy', 15.00, TRUE),

-- BISCUITS
('Chocolate Chip Cookies', 'Biscuits', 25.00, TRUE),
('Oreo Biscuits', 'Biscuits', 20.00, TRUE),
('Romany Creams', 'Biscuits', 25.00, TRUE),

-- SWEET MIXES
('Assorted Sweet Mix', 'Sweet Mixes', 30.00, TRUE),
('Rainbow Sweet Mix', 'Sweet Mixes', 30.00, TRUE)
ON CONFLICT (name, category) DO NOTHING;

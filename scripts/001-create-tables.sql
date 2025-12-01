-- Tabela de bugs
CREATE TABLE bugs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'in-progress', 'resolved')),
  media_url TEXT,
  media_type TEXT CHECK (media_type IN ('image', 'video')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Tabela de encomendas
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'in-progress', 'delivered', 'cancelled')),
  value DECIMAL(10, 2) NOT NULL DEFAULT 0,
  delivery_date DATE NOT NULL,
  client_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Habilitar RLS
ALTER TABLE bugs ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para bugs
CREATE POLICY "Users can view their own bugs" ON bugs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own bugs" ON bugs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own bugs" ON bugs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own bugs" ON bugs FOR DELETE USING (auth.uid() = user_id);

-- Políticas RLS para orders
CREATE POLICY "Users can view their own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own orders" ON orders FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own orders" ON orders FOR DELETE USING (auth.uid() = user_id);

-- Índices para performance
CREATE INDEX bugs_user_id_idx ON bugs(user_id);
CREATE INDEX bugs_created_at_idx ON bugs(created_at DESC);
CREATE INDEX orders_user_id_idx ON orders(user_id);
CREATE INDEX orders_delivery_date_idx ON orders(delivery_date);

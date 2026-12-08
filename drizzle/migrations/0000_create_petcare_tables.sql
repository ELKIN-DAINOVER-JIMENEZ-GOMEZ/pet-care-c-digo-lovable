CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('veterinarias', 'farmacias', 'tiendas', 'peluqueria', 'otros')),
  provider_name TEXT NOT NULL DEFAULT 'Compañía Veterinaria',
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL CHECK (price >= 0),
  price_label TEXT NOT NULL,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.8,
  review_count INTEGER NOT NULL DEFAULT 24,
  distance_km NUMERIC(3,1) NOT NULL DEFAULT 1.2,
  is_verified BOOLEAN NOT NULL DEFAULT true,
  is_home_service BOOLEAN NOT NULL DEFAULT false,
  is_24h BOOLEAN NOT NULL DEFAULT false,
  pet_types TEXT[] NOT NULL DEFAULT ARRAY['perro', 'gato'],
  action_type TEXT NOT NULL DEFAULT 'reservar' CHECK (action_type IN ('reservar', 'tienda')),
  icon_key TEXT NOT NULL DEFAULT 'syringe',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_popular BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.services TO anon, authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view services"
ON public.services FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can insert services"
ON public.services FOR INSERT TO anon, authenticated
WITH CHECK (char_length(trim(name)) > 0);

CREATE POLICY "Anyone can update services"
ON public.services FOR UPDATE TO anon, authenticated
USING (true) WITH CHECK (char_length(trim(name)) > 0);

CREATE POLICY "Anyone can delete services"
ON public.services FOR DELETE TO anon, authenticated
USING (true);

CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  provider_name TEXT NOT NULL DEFAULT 'Compañía Veterinaria',
  client_name TEXT NOT NULL DEFAULT 'Laura Andrade',
  pet_name TEXT NOT NULL,
  date_label TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  total_price INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX bookings_service_id_idx ON public.bookings (service_id);
CREATE INDEX bookings_status_idx ON public.bookings (status, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO anon, authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view bookings"
ON public.bookings FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can create bookings"
ON public.bookings FOR INSERT TO anon, authenticated
WITH CHECK (char_length(trim(service_name)) > 0);

CREATE POLICY "Anyone can update bookings"
ON public.bookings FOR UPDATE TO anon, authenticated
USING (true) WITH CHECK (status IN ('pending', 'accepted', 'rejected'));

CREATE TABLE public.pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  species TEXT NOT NULL CHECK (species IN ('Perro', 'Gato', 'Otro')),
  breed TEXT NOT NULL,
  age TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pets TO anon, authenticated;
GRANT ALL ON public.pets TO service_role;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view pets"
ON public.pets FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can insert pets"
ON public.pets FOR INSERT TO anon, authenticated
WITH CHECK (char_length(trim(name)) > 0);

CREATE POLICY "Anyone can delete pets"
ON public.pets FOR DELETE TO anon, authenticated
USING (true);

CREATE TABLE public.suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.suggestions TO anon, authenticated;
GRANT ALL ON public.suggestions TO service_role;
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view suggestions"
ON public.suggestions FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can insert suggestions"
ON public.suggestions FOR INSERT TO anon, authenticated
WITH CHECK (char_length(trim(message)) > 0);

-- Seed initial services matching the PetCare prototype
INSERT INTO public.services
  (name, category, provider_name, description, price, price_label, rating, review_count, distance_km, is_verified, is_home_service, is_24h, pet_types, action_type, icon_key, is_active, is_popular)
VALUES
  ('Vacunación a Domicilio - VetCare', 'veterinarias', 'Compañía Veterinaria', 'Esquema completo de vacunación y desparasitación en la comodidad de tu hogar.', 65000, '$65.000 / visita', 4.9, 128, 1.1, true, true, false, ARRAY['perro', 'gato'], 'reservar', 'syringe', true, true),
  ('Guardería y Hotel PetFriends', 'otros', 'Compañía Veterinaria', 'Cuidado diurno y hospedaje con zonas verdes supervisadas y reportes diarios.', 120000, '$120.000 / día', 4.8, 94, 2.3, true, true, true, ARRAY['perro', 'gato'], 'reservar', 'dove', true, false),
  ('Peluquería Spa Canino', 'peluqueria', 'Compañía Veterinaria', 'Baño medicado, corte de raza, limpieza de oídos y corte de uñas sin estrés.', 45000, 'Desde $45.000', 4.9, 215, 0.8, true, false, false, ARRAY['perro', 'gato'], 'reservar', 'scissors', true, true),
  ('Clínica Veterinaria San Francisco', 'veterinarias', 'Compañía Veterinaria', 'Consulta general, urgencias veterinarias, rayos X y laboratorio clínico.', 80000, '$80.000 / consulta', 4.9, 310, 1.5, true, false, true, ARRAY['perro', 'gato'], 'reservar', 'stethoscope', true, true),
  ('Farmacia Animal Care', 'farmacias', 'Animal Care Pharma', 'Medicamentos veterinarios, antipulgas, vitaminas y fórmulas dermatológicas.', 25000, 'Desde $25.000', 4.7, 76, 1.4, true, true, false, ARRAY['perro', 'gato'], 'tienda', 'pill', true, false),
  ('Tienda Amigos & Patas', 'tiendas', 'Amigos & Patas', 'Alimentos premium, juguetes interactivos, camas ortopédicas y accesorios.', 35000, 'Desde $35.000', 4.8, 142, 1.9, true, true, false, ARRAY['perro', 'gato'], 'tienda', 'bags', true, false),
  ('Paseador PetWalk Bogotá', 'otros', 'PetWalk Team', 'Paseos individuales y grupales de 60 minutos con rastreo en tiempo real.', 30000, '$30.000 / hora', 4.8, 63, 0.6, true, true, false, ARRAY['perro'], 'reservar', 'dog', true, false);

-- Seed initial pets matching the PetCare prototype (Milo & Luna)
INSERT INTO public.pets (name, species, breed, age, notes, image_url)
VALUES
  ('Milo', 'Perro', 'Criollo · 3 años', '3 años', 'Vacunas al día. Muy sociable y le encantan los paseos.', ''),
  ('Luna', 'Gato', 'Doméstico · 2 años', '2 años', 'Esterilizada. Prefiere consultas tranquilas a domicilio.', '');

-- Seed initial bookings matching the Provider Panel (3 pending + 1 accepted today)
INSERT INTO public.bookings (service_name, provider_name, client_name, pet_name, date_label, time_slot, notes, total_price, status)
VALUES
  ('Consulta general · Milo', 'Compañía Veterinaria', 'Laura Andrade', 'Milo', 'Hoy', '10:00', 'Control anual y revisión dental', 80000, 'pending'),
  ('Vacunación a Domicilio · Luna', 'Compañía Veterinaria', 'Carlos Méndez', 'Luna', 'Mañana', '11:00', 'Refuerzo triple felina', 65000, 'pending'),
  ('Peluquería Spa Canino · Rocky', 'Compañía Veterinaria', 'Sofía Gómez', 'Rocky', 'Mañana', '14:00', 'Baño hipoalergénico', 45000, 'pending'),
  ('Consulta veterinaria · Max', 'Compañía Veterinaria', 'Andrés Ruiz', 'Max', 'Hoy', '09:00', 'Seguimiento post-operatorio', 80000, 'accepted');

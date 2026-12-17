-- =============================================================================
-- InduLav · Datos de ejemplo: 15 repuestos para lavandería industrial (COP)
-- Compatibilidad expresada por tipo y capacidad de equipo.
-- Idempotente: se puede ejecutar varias veces sin duplicar datos.
-- =============================================================================

insert into public.categories (slug, name, code) values
  ('motor-transmision', 'Motor y transmisión',  'MOT'),
  ('puerta-sellos',     'Puerta y sellos',      'PTA'),
  ('control',           'Control y electrónica','CTL'),
  ('secado',            'Secado',               'SEC'),
  ('agua-drenaje',      'Agua y drenaje',       'AGU')
on conflict (slug) do nothing;

insert into public.products
  (sku, name, description, brand, category_id, price, stock, min_stock, compatibility)
select p.sku, p.name, p.description, p.brand, c.id, p.price, p.stock, p.min_stock, p.compatibility
from (values
  -- Motor y transmisión
  ('IL-MOT-001', 'Correa de transmisión Poly-V',
   'Correa de alto torque entre motor y tambor. Revisar cada 2.000 horas de uso.', 'Gates', 'motor-transmision',
   165000, 14, 4, array['Lavadoras frontales 18–24 kg']),
  ('IL-MOT-002', 'Kit de rodamientos y retén del tambor',
   'Dos rodamientos, retén y tuercas. Se recomienda cambiarlo completo ante ruido en el centrifugado.', 'SKF', 'motor-transmision',
   680000, 5, 3, array['Lavadoras frontales 18–24 kg', 'Lavadoras frontales 32 kg']),
  ('IL-MOT-003', 'Variador de frecuencia 2,2 kW',
   'Controla la velocidad del motor en lavado y centrifugado. Incluye parámetros precargados.', 'Danfoss', 'motor-transmision',
   3200000, 2, 2, array['Lavadoras frontales 32–52 kg']),

  -- Puerta y sellos
  ('IL-PTA-001', 'Empaque de puerta (fuelle) EPDM',
   'Resistente a químicos de lavado y a 95 °C. Evita fugas en el frente de la máquina.', 'InduLav Select', 'puerta-sellos',
   420000, 9, 4, array['Lavadoras frontales 18–24 kg']),
  ('IL-PTA-002', 'Cerradura de puerta con interruptor de seguridad',
   'Bloquea la puerta durante el ciclo y confirma el cierre al control. Pieza crítica de seguridad.', 'InduLav Select', 'puerta-sellos',
   540000, 3, 3, array['Lavadoras frontales 18–52 kg']),
  ('IL-PTA-003', 'Bisagra de puerta reforzada',
   'Bisagra de acero inoxidable con pasador. Corrige puertas descolgadas que dañan el empaque.', 'InduLav Select', 'puerta-sellos',
   210000, 0, 2, array['Lavadoras frontales 32–52 kg']),

  -- Control y electrónica
  ('IL-CTL-001', 'Tarjeta de control principal',
   'Tarjeta reprogramable con ciclos de fábrica. Se entrega probada en banco.', 'InduLav Select', 'control',
   2450000, 2, 1, array['Lavadoras frontales 18–24 kg']),
  ('IL-CTL-002', 'Sensor de temperatura NTC',
   'Mide la temperatura del agua del tambor. Lectura errónea = ciclos fríos o sobrecalentados.', 'Honeywell', 'control',
   95000, 18, 6, array['Lavadoras frontales 18–52 kg', 'Secadoras 24–52 kg']),
  ('IL-CTL-003', 'Electroválvula de entrada de agua doble',
   'Válvula de dos vías (fría/caliente) con bobinas de 24 V.', 'Bürkert', 'control',
   185000, 11, 4, array['Lavadoras frontales 18–32 kg']),
  ('IL-CTL-004', 'Presostato de nivel de agua',
   'Detecta el nivel del tambor para controlar llenado y desagüe.', 'Danfoss', 'control',
   160000, 7, 3, array['Lavadoras frontales 18–52 kg']),

  -- Secado
  ('IL-SEC-001', 'Encendedor de quemador a gas',
   'Encendedor de carburo de silicio. Falla típica: la secadora gira pero no calienta.', 'Robertshaw', 'secado',
   230000, 6, 4, array['Secadoras a gas 24–52 kg']),
  ('IL-SEC-002', 'Termostato de seguridad (límite alto)',
   'Corta el calentamiento ante sobretemperatura. Rearme manual.', 'Klixon', 'secado',
   75000, 20, 6, array['Secadoras a gas y eléctricas 24–52 kg']),
  ('IL-SEC-003', 'Juego de bobinas de válvula de gas',
   'Par de bobinas para la válvula de gas del quemador.', 'Honeywell', 'secado',
   310000, 1, 3, array['Secadoras a gas 24–52 kg']),
  ('IL-SEC-004', 'Filtro de pelusa en malla de acero',
   'Malla de reemplazo. Un filtro saturado alarga el secado y aumenta el consumo de gas.', 'InduLav Select', 'secado',
   145000, 12, 4, array['Secadoras 24–32 kg']),

  -- Agua y drenaje
  ('IL-AGU-001', 'Válvula de desagüe de 3"',
   'Válvula normalmente abierta de 24 V para vaciado rápido del tambor.', 'Bürkert', 'agua-drenaje',
   650000, 4, 2, array['Lavadoras frontales 18–52 kg'])
) as p(sku, name, description, brand, category_slug, price, stock, min_stock, compatibility)
join public.categories c on c.slug = p.category_slug
on conflict (sku) do nothing;

-- =============================================================================
-- InduLav · Datos de ejemplo: 24 repuestos para lavandería industrial (COP)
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
   650000, 4, 2, array['Lavadoras frontales 18–52 kg']),

  -- Ampliación del catálogo
  ('IL-MOT-004', 'Motor eléctrico trifásico 1,5 kW',
   'Motor de inducción 220/380 V, 1.450 rpm, IP55 y eficiencia IE2. Se entrega con chaveta y caja de bornes sellada.', 'WEG', 'motor-transmision',
   1850000, 4, 2, array['Lavadoras frontales 24–32 kg']),
  ('IL-MOT-005', 'Amortiguador de suspensión del tambor',
   'Amortiguador con resorte helicoidal y casquillos de goma. Reduce la vibración en el centrifugado. Se cambian en juego de 2 o 4.', 'Suspa', 'motor-transmision',
   285000, 9, 4, array['Lavadoras frontales 18–32 kg']),
  ('IL-PTA-004', 'Manija de puerta en acero inoxidable',
   'Manija tubular AISI 304 con bases satinadas y tornillería. Reemplaza manijas flojas o rotas sin cambiar la puerta.', 'InduLav Select', 'puerta-sellos',
   175000, 12, 4, array['Lavadoras frontales 18–52 kg', 'Secadoras 24–52 kg']),
  ('IL-CTL-005', 'Contactor trifásico 25 A, bobina 24 V',
   'Contactor 3P+1NA para motor de tambor o resistencias. Bobina de 24 V y terminales con tornillo.', 'Schneider', 'control',
   190000, 7, 3, array['Lavadoras frontales 18–52 kg', 'Secadoras eléctricas 24–52 kg']),
  ('IL-CTL-006', 'Pulsador de paro de emergencia',
   'Hongo rojo de 40 mm con enclavamiento y placa amarilla rotulada. Contacto normalmente cerrado.', 'Schneider', 'control',
   98000, 15, 5, array['Lavadoras frontales 18–52 kg', 'Secadoras 24–52 kg']),

  ('IL-SEC-005', 'Rodillo de soporte del tambor',
   'Rueda de uretano con eje y soporte de acero. Si hay ruido o vibración en el giro del tambor, cámbialos en pareja.', 'InduLav Select', 'secado',
   135000, 10, 4, array['Secadoras 24–52 kg']),

  ('IL-AGU-002', 'Bomba de drenaje 90 W',
   'Bomba centrífuga de 220 V para evacuar el agua del tambor. Voluta de polipropileno y motor sellado.', 'Askoll', 'agua-drenaje',
   380000, 2, 3, array['Lavadoras frontales 18–32 kg']),
  ('IL-AGU-003', 'Manguera de entrada reforzada 3/4"',
   'Manguera trenzada de 1,5 m para agua fría o caliente hasta 90 °C, con tuercas de latón y empaques.', 'InduLav Select', 'agua-drenaje',
   68000, 22, 8, array['Lavadoras frontales 18–52 kg']),
  ('IL-AGU-004', 'Filtro de malla de entrada de agua',
   'Filtro cilíndrico de acero con racor de latón y empaque. Retiene sedimentos antes de la electroválvula.', 'InduLav Select', 'agua-drenaje',
   42000, 30, 10, array['Lavadoras frontales 18–52 kg'])
) as p(sku, name, description, brand, category_slug, price, stock, min_stock, compatibility)
join public.categories c on c.slug = p.category_slug
on conflict (sku) do nothing;

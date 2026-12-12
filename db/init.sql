CREATE TABLE IF NOT EXISTS salas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  capacidad INTEGER NOT NULL CHECK (capacidad > 0),
  activa BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS reservas (
  id SERIAL PRIMARY KEY,
  sala_id INTEGER NOT NULL REFERENCES salas(id),
  solicitante VARCHAR(120) NOT NULL,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  motivo VARCHAR(250),
  estado VARCHAR(20) NOT NULL DEFAULT 'CONFIRMADA',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (hora_inicio < hora_fin)
);

INSERT INTO salas (nombre, capacidad) VALUES
 ('Sala Norte', 6),
 ('Sala Sur', 10),
 ('Sala Multimedia', 8)
ON CONFLICT (nombre) DO NOTHING;
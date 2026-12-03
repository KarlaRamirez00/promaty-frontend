export interface DemoStaff {
  /** Cuerpo y dígito verificador, sin puntos ni guion. */
  rut: string;
  rutFormatted: string;
  firstName: string;
  registeredSex: 'Femenino' | 'Masculino';
  paternalLastName: string;
  maternalLastName: string;
  email: string;
  phone: string;
  region: string;
  province: string;
  commune: string;
  address: string;
}

const FEMALE_NAMES = [
  'Camila', 'Valentina', 'Francisca', 'Javiera', 'Constanza', 'Catalina', 'Fernanda', 'Antonia',
  'Isidora', 'Sofía', 'Martina', 'Daniela', 'Paula', 'Carolina', 'Macarena', 'Ignacia',
  'Florencia', 'Josefa', 'Trinidad', 'Montserrat', 'Natalia', 'Bárbara', 'Paulina', 'Andrea',
  'Karen',
];
const MALE_NAMES = [
  'Ignacio', 'Felipe', 'Diego', 'Matías', 'Benjamín', 'Sebastián', 'Nicolás',
  'Vicente', 'Joaquín', 'Tomás', 'Cristóbal', 'Gonzalo', 'Javier', 'Francisco', 'Andrés',
  'Rodrigo', 'Pablo', 'Claudio', 'Maximiliano', 'Martín', 'Alejandro', 'Cristian', 'Patricio',
  'Esteban', 'Mauricio',
];
const LAST_NAMES = [
  'González', 'Muñoz', 'Rojas', 'Díaz', 'Pérez', 'Soto', 'Contreras', 'Silva',
  'Martínez', 'Sepúlveda', 'Morales', 'Rodríguez', 'López', 'Araya', 'Fuentes', 'Hernández',
  'Torres', 'Espinoza', 'Flores', 'Castillo', 'Valenzuela', 'Tapia', 'Reyes', 'Gutiérrez',
  'Castro', 'Pizarro', 'Álvarez', 'Vásquez', 'Sánchez', 'Fernández', 'Ramírez', 'Carrasco',
  'Gómez', 'Cortés', 'Herrera', 'Núñez', 'Jara', 'Vergara', 'Rivera', 'Figueroa',
  'Riquelme', 'García', 'Miranda', 'Bravo', 'Vera', 'Molina', 'Vega', 'Campos',
  'Sandoval', 'Orellana',
];

// Los nombres deben coincidir con los del catálogo; cada calle pertenece a su comuna.
const LOCATIONS = [
  { region: 'Tarapacá', province: 'Iquique', commune: 'Iquique', street: 'Avenida Arturo Prat' },
  { region: 'Antofagasta', province: 'Antofagasta', commune: 'Antofagasta', street: 'Avenida Angamos' },
  { region: 'Coquimbo', province: 'Elqui', commune: 'La Serena', street: 'Avenida Francisco de Aguirre' },
  { region: 'Valparaíso', province: 'Valparaíso', commune: 'Valparaíso', street: 'Avenida Pedro Montt' },
  { region: 'Valparaíso', province: 'Valparaíso', commune: 'Viña del Mar', street: 'Avenida Libertad' },
  { region: "Región del Libertador Gral. Bernardo O'Higgins", province: 'Cachapoal', commune: 'Rancagua', street: 'Avenida Libertador Bernardo OHiggins' },
  { region: 'Región del Maule', province: 'Talca', commune: 'Talca', street: 'Calle Uno Sur' },
  { region: 'Región del Ñuble', province: 'Diguillín', commune: 'Chillán', street: 'Avenida Libertad' },
  { region: 'Región del Biobío', province: 'Concepción', commune: 'Concepción', street: 'Calle Barros Arana' },
  { region: 'Región de la Araucanía', province: 'Cautín', commune: 'Temuco', street: 'Avenida Alemania' },
  { region: 'Región de los Ríos', province: 'Valdivia', commune: 'Valdivia', street: 'Avenida Ramón Picarte' },
  { region: 'Región de los Lagos', province: 'Llanquihue', commune: 'Puerto Montt', street: 'Avenida Diego Portales' },
  { region: 'Región de Magallanes y de la Antártica Chilena', province: 'Magallanes', commune: 'Punta Arenas', street: 'Avenida Colón' },
  { region: 'Región Metropolitana de Santiago', province: 'Santiago', commune: 'Providencia', street: 'Avenida Providencia' },
  { region: 'Región Metropolitana de Santiago', province: 'Santiago', commune: 'Ñuñoa', street: 'Avenida Irarrázaval' },
  { region: 'Región Metropolitana de Santiago', province: 'Santiago', commune: 'Maipú', street: 'Avenida Pajaritos' },
];

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** Quita tildes y eñes: la dirección de correo solo admite caracteres simples. */
function toEmailText(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function randomDigits(length: number): string {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}

function verifierDigit(body: string): string {
  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  if (remainder === 11) return '0';
  if (remainder === 10) return 'K';
  return String(remainder);
}

export function buildDemoStaff(): DemoStaff {
  const body = String(10_000_000 + Math.floor(Math.random() * 15_000_000));
  const dv = verifierDigit(body);
  // Se sortea sobre ambas listas juntas para que cada nombre tenga la misma probabilidad.
  const firstName = pick([...FEMALE_NAMES, ...MALE_NAMES]);
  const paternalLastName = pick(LAST_NAMES);
  const maternalLastName = pick(LAST_NAMES.filter((lastName) => lastName !== paternalLastName));
  const initials = `${paternalLastName[0]}${maternalLastName[0]}`;
  const { street, ...location } = pick(LOCATIONS);
  return {
    ...location,
    address: `${street} ${100 + Math.floor(Math.random() * 1900)}`,
    rut: `${body}${dv}`,
    rutFormatted: `${body.slice(0, 2)}.${body.slice(2, 5)}.${body.slice(5)}-${dv}`,
    firstName,
    registeredSex: FEMALE_NAMES.includes(firstName) ? 'Femenino' : 'Masculino',
    paternalLastName,
    maternalLastName,
    email: `${toEmailText(firstName)}.${toEmailText(initials)}@example.cl`,
    phone: `9${randomDigits(8)}`,
  };
}

/** Coincide con el RUT escrito con o sin puntos y guion. */
export function rutPattern(rut: string): RegExp {
  return new RegExp(rut.split('').join('\\D*'), 'i');
}

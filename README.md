# AnkiMed PRO

Preguntas de medicina interna organizadas por especialidad. Quiz estilo "Preguntados" con feedback inmediato y explicaciones clínicas.

## Stack

- **React + Vite** (SPA)
- **Tailwind CSS**
- **Supabase** (PostgreSQL)
- **Deploy: Vercel**

---

## Setup rápido

### 1. Clonar e instalar dependencias

```bash
git clone https://github.com/tu-usuario/ankimed-pro.git
cd ankimed-pro
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales de Supabase
```

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Crear tablas en Supabase

Ve a **SQL Editor** en tu proyecto de Supabase y ejecuta:

```sql
-- Tabla de preguntas
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  question text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct integer not null check (correct between 0 and 3),
  explanation text not null,
  created_at timestamptz default now()
);

-- Tabla de reportes de error
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  question_id uuid references public.questions(id) on delete cascade,
  reason text not null,
  comment text,
  created_at timestamptz default now()
);

-- Tabla de progreso de usuario (opcional, para auth futura)
create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  answered_correct boolean not null,
  answered_at timestamptz default now(),
  unique(user_id, question_id)
);

-- Habilitar acceso público de lectura a questions
alter table public.questions enable row level security;
create policy "anyone can read questions"
  on public.questions for select
  using (true);

-- Permitir insertar reportes sin auth
alter table public.reports enable row level security;
create policy "anyone can insert reports"
  on public.reports for insert
  with check (true);
```

### 4. Cargar las preguntas iniciales

En **Table Editor > questions**, importar el JSON o usar el SQL Editor:

```sql
insert into public.questions (category, question, option_a, option_b, option_c, option_d, correct, explanation) values
('Cardiología', '¿Cuál es el hallazgo electrocardiográfico más característico del infarto agudo al miocardio con elevación del segmento ST (IAMCEST) en su fase aguda?', 'Inversión difusa de ondas T', 'Supradesnivel del ST convexo hacia arriba en derivadas contiguas', 'Aparición de ondas U prominentes', 'Bloqueo AV de primer grado', 1, 'El IAMCEST se caracteriza por supradesnivel del segmento ST ≥1 mm en dos derivadas contiguas (o ≥2 mm en V1-V3), con morfología convexa hacia arriba («lomo de delfín»). Esto refleja la injuria transmural aguda y es el criterio para activar la reperfusión emergente.'),
('Cardiología', 'En un paciente con insuficiencia cardíaca con fracción de eyección reducida (ICFEr), ¿cuál de los siguientes fármacos ha demostrado reducción de mortalidad?', 'Amlodipino', 'Sacubitril/Valsartán', 'Diltiazem', 'Ivabradina como monoterapia', 1, 'Sacubitril/Valsartán (ARNI) demostró reducción significativa de mortalidad cardiovascular y hospitalizaciones por IC en el estudio PARADIGM-HF, y es pilar del tratamiento de la ICFEr junto con betabloqueadores, antagonistas de mineralocorticoides e iSGLT2.'),
('Cardiología', '¿Cuál de los siguientes NO es un criterio de gravedad en la estenosis aórtica severa?', 'Área valvular < 1.0 cm²', 'Gradiente medio > 40 mmHg', 'Velocidad máxima > 4 m/s', 'Fracción de eyección < 60%', 3, 'Los criterios ecocardiográficos de estenosis aórtica severa son: área valvular <1.0 cm² (o <0.6 cm²/m²), gradiente medio >40 mmHg y velocidad máxima >4 m/s. La FEVI <60% no es criterio de severidad de la estenosis, aunque sí indica disfunción ventricular asociada y es criterio de intervención (clase I) según las guías ESC 2021.'),
('Neumología', '¿Cuál es el patrón espirométrico característico de la enfermedad pulmonar obstructiva crónica (EPOC)?', 'VEF1/CVF ≥ 0.70 con CVF disminuida', 'VEF1/CVF < 0.70 post-broncodilatador', 'CVF < 80% con VEF1/CVF normal', 'Aumento del VEF1 > 12% post-broncodilatador', 1, 'El diagnóstico espirométrico de EPOC requiere una relación VEF1/CVF < 0.70 post-broncodilatador (GOLD). Esto confirma la limitación al flujo aéreo no completamente reversible. La reversibilidad significativa (>12% y >200 mL) orienta más a asma.'),
('Neumología', '¿Cuál es el criterio de Light para clasificar un derrame pleural como exudado?', 'Proteínas del líquido pleural/sérico > 0.5', 'Glucosa del líquido pleural < 60 mg/dL', 'pH del líquido pleural < 7.20', 'Leucocitos > 10.000/μL en líquido pleural', 0, 'Los criterios de Light clasifican un derrame como exudado si cumple al menos uno: proteínas LP/suero >0.5, LDH LP/suero >0.6, o LDH LP >2/3 del límite superior normal sérico. La glucosa baja y el pH bajo son útiles para evaluar complicación del derrame (empiema, derrame paraneumónico complicado), pero no son criterios de Light.'),
('Nefrología', '¿Cuál es la causa más frecuente de síndrome nefrótico en adultos?', 'Nefropatía por IgA', 'Glomeruloesclerosis focal y segmentaria (GEFS)', 'Nefropatía membranosa', 'Enfermedad de cambios mínimos', 2, 'En adultos, la nefropatía membranosa es la causa más frecuente de síndrome nefrótico primario (aproximadamente 30-40% de los casos). En niños, la causa más frecuente es la enfermedad de cambios mínimos. Siempre debe descartarse causa secundaria (neoplasias, LES, hepatitis B).'),
('Neurología', 'En un paciente con ACV isquémico agudo, ¿cuál es la ventana temporal máxima para la trombólisis IV con alteplasa?', '3 horas desde el inicio de los síntomas', '4.5 horas desde el inicio de los síntomas', '6 horas desde el inicio de los síntomas', '8 horas desde el inicio de los síntomas', 1, 'La ventana para trombólisis IV con alteplasa es de hasta 4.5 horas desde el inicio de los síntomas (estudio ECASS-III). Entre 3-4.5 horas existen criterios de exclusión adicionales. La trombectomía mecánica puede extenderse hasta 24 horas en pacientes seleccionados con mismatch clínico-imagenológico.'),
('Endocrinología', '¿Cuál es el examen de primera línea para el screening de hipotiroidismo?', 'T4 libre', 'T3 total', 'TSH sérica', 'Anticuerpos anti-TPO', 2, 'La TSH sérica es el examen más sensible para detectar disfunción tiroidea, ya que se altera antes que las hormonas periféricas gracias a la relación log-lineal con T4 libre. Una TSH elevada con T4L normal define el hipotiroidismo subclínico; con T4L baja, el hipotiroidismo clínico.'),
('Gastroenterología', '¿Cuál es la indicación más apropiada de erradicación de Helicobacter pylori?', 'Dispepsia funcional sin estudio endoscópico', 'Úlcera péptica activa o antecedente de úlcera', 'Reflujo gastroesofágico crónico', 'Uso crónico de IBP sin síntomas', 1, 'La erradicación de H. pylori está fuertemente indicada en úlcera péptica activa o con antecedente (gástrica o duodenal), linfoma MALT gástrico, post-resección de cáncer gástrico precoz, y familiares de primer grado de pacientes con cáncer gástrico. El esquema de primera línea es terapia triple con IBP + claritromicina + amoxicilina por 14 días.'),
('Infectología', '¿Cuál es el esquema antibiótico empírico de primera línea para una neumonía adquirida en la comunidad (NAC) de manejo ambulatorio en un adulto sin comorbilidades?', 'Amoxicilina/Ácido clavulánico', 'Levofloxacino', 'Amoxicilina en dosis altas', 'Ceftriaxona + Azitromicina', 2, 'Para NAC ambulatoria en adultos sin comorbilidades, las guías ATS/IDSA 2019 recomiendan amoxicilina en dosis altas (1g c/8h) como primera línea. Alternativas incluyen doxiciclina o macrólidos (donde la resistencia local del neumococo sea <25%). Las fluoroquinolonas respiratorias se reservan para pacientes con comorbilidades.'),
('Hematología', '¿Cuál es el hallazgo más característico en el frotis de sangre periférica de una anemia megaloblástica?', 'Esquistocitos', 'Neutrófilos hipersegmentados', 'Células en diana', 'Esferocitos', 1, 'Los neutrófilos hipersegmentados (≥5 lóbulos) son el hallazgo más específico de anemia megaloblástica en el frotis. Se acompañan de macroovalocitos. Las causas principales son déficit de vitamina B12 y ácido fólico, que alteran la síntesis de ADN.'),
('Hematología', '¿Cuál es la alteración de laboratorio más característica de la coagulación intravascular diseminada (CID) aguda?', 'Trombocitosis', 'Fibrinógeno elevado', 'Dímero D elevado con plaquetas bajas', 'Tiempo de protrombina normal', 2, 'La CID aguda se caracteriza por consumo de factores de coagulación y plaquetas con activación fibrinolítica. El dímero D elevado junto con trombocitopenia, prolongación de TP/TTPA y fibrinógeno bajo conforman el patrón típico. El score ISTH permite el diagnóstico.'),
('Geriatría', '¿Cuál de los siguientes es un criterio del fenotipo de fragilidad de Fried?', 'Deterioro cognitivo', 'Pérdida de peso no intencional >4.5 kg en un año', 'Incontinencia urinaria', 'Polifarmacia', 1, 'El fenotipo de fragilidad de Fried incluye 5 criterios: pérdida de peso no intencional (>4.5 kg/año), agotamiento autorreferido, debilidad (baja fuerza de prensión), velocidad de marcha lenta y baja actividad física. Con ≥3 criterios se define fragilidad; 1-2 criterios es pre-fragilidad.'),
('Geriatría', 'En un adulto mayor, ¿cuál es la herramienta de screening más utilizada para detectar deterioro cognitivo?', 'Escala de Barthel', 'Mini-Mental State Examination (MMSE)', 'Escala de Braden', 'Índice de Charlson', 1, 'El MMSE (Folstein) es el test de screening cognitivo más utilizado. Evalúa orientación, registro, atención, memoria, lenguaje y praxis visuoconstructiva. Un puntaje <24/30 sugiere deterioro cognitivo, aunque debe ajustarse por escolaridad. El MoCA es más sensible para deterioro cognitivo leve.'),
('Diabetes', 'Según las guías ADA 2024, ¿cuál es el objetivo de HbA1c para la mayoría de los adultos con diabetes tipo 2?', '< 6.0%', '< 6.5%', '< 7.0%', '< 8.0%', 2, 'La ADA recomienda un objetivo de HbA1c <7.0% para la mayoría de los adultos no embarazados con diabetes. Este objetivo puede ser más estricto (<6.5%) en pacientes seleccionados sin riesgo de hipoglicemia, o más laxo (<8.0%) en ancianos frágiles, expectativa de vida limitada o alto riesgo de hipoglicemia.'),
('Diabetes', '¿Cuál es el fármaco de primera línea para el tratamiento de diabetes tipo 2 según las guías actuales?', 'Glibenclamida', 'Insulina NPH', 'Metformina', 'Sitagliptina', 2, 'La metformina sigue siendo el fármaco de primera línea por su eficacia, seguridad, bajo costo y beneficio cardiovascular. En pacientes con enfermedad cardiovascular aterosclerótica, insuficiencia cardíaca o enfermedad renal crónica, se recomienda agregar precozmente iSGLT2 o agonistas GLP-1 independiente de la HbA1c.'),
('Oncología', '¿Cuál es el marcador tumoral más utilizado para el seguimiento del cáncer colorrectal?', 'CA 19-9', 'AFP', 'CEA (Antígeno carcinoembrionario)', 'CA 125', 2, 'El CEA es el marcador más utilizado en el seguimiento post-operatorio del cáncer colorrectal. No se recomienda como screening por su baja sensibilidad y especificidad. Su elevación post-cirugía sugiere recurrencia. El CA 19-9 se usa más en cáncer de páncreas, AFP en hepatocarcinoma y CA 125 en cáncer de ovario.'),
('Oncología', '¿Cuál es la indicación principal del tamoxifeno en oncología?', 'Cáncer de próstata metastásico', 'Cáncer de mama con receptores hormonales positivos', 'Cáncer gástrico HER2 positivo', 'Melanoma avanzado', 1, 'El tamoxifeno es un modulador selectivo del receptor de estrógeno (SERM) indicado en cáncer de mama con receptores hormonales positivos (RE+/RP+), tanto en adyuvancia como en enfermedad metastásica. En premenopáusicas es el tratamiento hormonal estándar por 5-10 años. Los inhibidores de aromatasa se prefieren en postmenopáusicas.');
```

### 5. Correr en desarrollo

```bash
npm run dev
```

### 6. Deploy en Vercel

1. Subir el repositorio a GitHub
2. Importar el proyecto en [vercel.com](https://vercel.com)
3. Agregar las variables de entorno:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

---

## Agregar más preguntas

Insertar directamente en el **Table Editor** de Supabase o via SQL:

```sql
insert into public.questions (category, question, option_a, option_b, option_c, option_d, correct, explanation)
values ('Reumatología', '...', '...', '...', '...', '...', 0, '...');
```

Las nuevas categorías aparecen automáticamente en la app sin cambios de código.

## Funcionalidades

- Quiz por especialidad o modo aleatorio global
- Sistema de bloques para categorías con más de 20 preguntas
- Progreso guardado en localStorage (sin login requerido)
- Reporte de errores guardado en Supabase
- Dark mode + toggle de sonido
- Atajos de teclado: `A/B/C/D` o `1/2/3/4` para responder, `Enter/Espacio` para siguiente
- 100% responsive (mobile-first)

# Mini cartera de créditos

Aplicación para crear créditos, ver su plan de cuotas y registrar pagos.
Prueba técnica para Celutecn.

**Tecnologías:** Node.js, Express, Knex, MySQL 8.4, React, Vite y Tailwind.

## Cómo ejecutarla

Se necesita Docker, Git y Node.js 20.19 o superior.

1. Clonar el repositorio y crear el archivo de configuración:

   ```bash
   git clone https://github.com/ALEJ4NDRO2025/mini-cartera.git
   cd mini-cartera
   cp .env.example .env
   ```

   Se pueden cambiar las contraseñas del `.env` antes de seguir. Si el puerto 3306
   está ocupado, se cambia `DB_PORT`.

2. Levantar la base de datos. La primera vez, esperar unos 30 segundos a que MySQL
   termine de iniciar:

   ```bash
   docker compose up -d
   ```

3. Preparar y encender el API, que queda en `http://localhost:3000`:

   ```bash
   cd backend
   npm install
   npm run migrar
   npm run datos
   npm run dev
   ```

   `npm run datos` **borra lo que haya** y carga 12 créditos de ejemplo.

4. En otra terminal, desde la raíz, encender la interfaz y abrir `http://localhost:5173`:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

**Tests:** `npm test` dentro de `backend`.

## API

| Método | Ruta | Qué hace |
|---|---|---|
| `POST` | `/creditos` | Crea un crédito y su plan de cuotas |
| `GET` | `/creditos?cedula=` | Lista los créditos; la cédula es opcional |
| `GET` | `/creditos/:id` | Muestra el crédito, sus cuotas y sus pagos |
| `POST` | `/creditos/:id/pagos` | Registra un pago y dice a qué cuotas se aplicó |

## Modelo de datos

```mermaid
erDiagram
    clientes ||--o{ creditos : "tiene"
    creditos ||--|{ cuotas : "se divide en"
    creditos ||--o{ pagos : "recibe"
    pagos ||--|{ pago_cuota : "se reparte en"
    cuotas ||--o{ pago_cuota : "se cubre con"

    clientes {
        int id PK
        varchar cedula UK "6 a 10 dígitos"
        varchar nombre
    }
    creditos {
        int id PK
        int cliente_id FK
        int valor_equipo "pesos enteros"
        int cuota_inicial "pesos enteros"
        int numero_cuotas "1 a 12"
        date fecha_inicio
    }
    cuotas {
        int id PK
        int credito_id FK
        int numero "posición en el crédito"
        date fecha_vencimiento
        int valor "pesos enteros"
    }
    pagos {
        int id PK
        int credito_id FK
        int monto "pesos enteros"
        date fecha_pago "día en que pagó"
        varchar referencia UK
        timestamp creado_en "cuándo se registró"
    }
    pago_cuota {
        int id PK
        int pago_id FK
        int cuota_id FK
        int monto_aplicado "pesos enteros"
    }
```

| Tabla | Qué guarda | Qué no se puede repetir |
|---|---|---|
| `clientes` | Las personas | La cédula |
| `creditos` | Cada venta a crédito | |
| `cuotas` | El plan de cuotas de cada crédito | El número de cuota dentro del crédito |
| `pagos` | El dinero recibido | La referencia |
| `pago_cuota` | Cuánto de cada pago fue a cada cuota | La pareja pago y cuota |

**Por qué existe `pago_cuota`:** un pago puede cubrir varias cuotas y una cuota puede
recibir varios pagos. Con esta tabla se sabe a dónde fue cada peso.

**Qué no se guarda:** el valor pagado, el saldo y el estado se calculan. Un crédito puede
entrar en mora con solo pasar los días, y un estado guardado quedaría desactualizado.

## Decisiones donde el enunciado no define

- **Cédula registrada con otro nombre:** se rechaza y no se guarda nada.
- **Referencia repetida:** se devuelve el pago que ya estaba, sin duplicarlo. Si llega con
  otro monto o para otro crédito, se rechaza.
- **Estados de la cuota:** pendiente, vencida (desde el día siguiente al vencimiento) y pagada.
- **Búsqueda:** encuentra las cédulas que empiezan por lo escrito.
- **Créditos por persona:** sin límite.
- **Cuota inicial:** puede ser cero.
- **"Hoy"** es la fecha de Colombia, sin importar dónde corra el servidor.

## Consultas SQL

Están en `consultas.sql`. Con la base encendida, desde la raíz:

```bash
docker compose exec -T db sh -c 'mysql --table --default-character-set=utf8mb4 -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' < consultas.sql
```

En la consulta (b), los días de atraso son los de la cuota más antigua del cliente, y el
valor vencido suma solo las cuotas con más de 30 días.

## Respaldo

**Qué respaldo.** La base de datos: los clientes, los créditos y los pagos del día. Si se
pierden, se compromete la operación del negocio, porque no se sabría quién debe ni cuánto.
El código ya está en GitHub.

**Cada cuánto y dónde.** Todos los días al terminar la jornada, de forma automática. Lo
programaría con cron y guardaría la copia fuera del equipo, por ejemplo en una nube privada.

**Cómo se hace.** `mysqldump` guarda toda la base en un archivo `.sql`:

```bash
mkdir -p respaldos
docker compose exec -T db sh -c 'mysqldump --single-transaction --default-character-set=utf8mb4 -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > respaldos/copia.sql
```

Para restaurar, ese archivo se carga con `mysql`. Primero lo hago en una base de prueba:

```bash
docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -e "CREATE DATABASE prueba_restauracion"'
docker compose exec -T db sh -c 'mysql --default-character-set=utf8mb4 -uroot -p"$MYSQL_ROOT_PASSWORD" prueba_restauracion' < respaldos/copia.sql
```

**Cómo sé que sirve.** Restauré la copia en la base de prueba y comparé las dos con una
consulta: ambas tenían 12 créditos, 15 pagos y $3.425.996.

## Caso de soporte

> «Registré un pago y el sistema lo muestra dos veces».

1. **Le pregunto a la cajera.** Que me muestre lo que ve y me dé la cédula del cliente y la
   referencia del pago. No asumo que se equivocó.
2. **Reviso la tabla `pagos`** de ese crédito: monto, referencia y hora de registro.
   - Si hay una sola fila, el pago está bien y lo que se repite es la pantalla. Se lo
     confirmo y reviso la interfaz.
   - Si hay dos con referencias distintas, el sistema las tomó como dos pagos. Busco el
     comprobante de la segunda para saber si el cliente pagó dos veces o fue un error al digitar.
3. **No borro nada por mi cuenta.** Es plata de un cliente, así que le aviso a mi superior
   con lo que encontré. Si se aprueba corregir, hago antes un respaldo y borro el pago junto
   con su reparto en una transacción, para que el saldo quede bien.
4. **Le confirmo a la cajera** cómo quedó el saldo.

El sistema no registra dos veces la misma referencia. Falta cubrir una referencia mal
escrita; una mejora sería escanearla del comprobante.

## Cómo lo resolví

**Cómo trabajé.** Usé Claude como apoyo durante todo el proyecto, por partes pequeñas: base
de datos, cálculos, pagos, API, interfaz y documentación. Probaba cada parte antes de seguir
con la siguiente y guardaba el avance en commits.

**Qué hizo la IA.** Generó buena parte del código: la lógica de cuotas y pagos, los
servicios, los tests, las consultas SQL y la interfaz. También me ayudó a ordenar este documento.

**Qué hice yo.** Elegí las tecnologías entre las opciones que me presentó, definí el modelo
de datos y escribí, con su guía, la mayoría de las migraciones. Organicé el backend por capas
y decidí qué hacer donde el enunciado no decía. Probé cada parte con Postman y en la interfaz.

**Dónde cambié de opinión.** Pensaba respaldar cada semana. Al ver que se podían perder
varios días de pagos, lo cambié a diario.

**Un error que me enseñó algo.** Después de un cambio, registrar pagos empezó a fallar
aunque todos los tests pasaban: probaban los cálculos, no los servicios. Lo encontré usando la
interfaz. Como todo va en una transacción, no quedó ningún dato a medias.

## Mejoras a futuro

1. **Tests de los servicios** contra una base de prueba, incluidos dos pagos al mismo tiempo.
   Habrían detectado el error que cuento arriba.
2. **Anular pagos en vez de borrarlos,** guardando el motivo, quién lo hizo y cuándo. Hoy,
   corregir un pago duplicado exige entrar a la base.
3. **Inicio de sesión con roles** de cajera y administrador, para saber quién registró cada pago.
4. **Leer la referencia del comprobante** o del datáfono en vez de escribirla. Evita los
   duplicados por un error al digitar.
5. **Corregir los datos de un cliente** con aprobación del administrador e historial de cambios.
   Hoy, una cédula registrada con otro nombre solo se rechaza.
6. **Respaldo automático con aviso si falla,** y una restauración de prueba cada mes.
7. **Páginas en la lista de créditos.** Hoy se cargan todos, y con miles sería lenta.
8. **Tope de valores en el API.** La interfaz limita los montos a nueve cifras, pero el API
   todavía no.

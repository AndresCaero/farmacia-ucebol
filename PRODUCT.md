# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Clientes de la farmacia de la Clínica UCEBOL** (Bolivia), en cuatro grupos confirmados:
  - pacientes de la clínica que compran sus recetas en la farmacia;
  - público general que compra en la farmacia;
  - estudiantes, docentes y personal vinculados a UCEBOL;
  - pacientes crónicos (hipertensión, diabetes, tiroides) que compran su tratamiento cada mes.
  Usan su celular para ver puntos, nivel, retos, recompensas y su tarjeta digital con QR.
- **Cajeros de farmacia**: en el mostrador escanean la tarjeta, arman la venta, aplican descuentos y puntos y cobran. Es un trabajo rápido, con fila de gente esperando.
- **Administración**: configura el programa (niveles, recompensas, retos) y sigue sus métricas.

## Product Purpose

Programa de fidelización con puntos para la farmacia de la Clínica UCEBOL. El cliente gana puntos al comprar y al cuidar su salud en la clínica, sube de nivel (Bronce, Plata, Oro, Platino) y recibe un descuento automático que crece con el nivel. Éxito: más clientes que vuelven, pacientes crónicos que no abandonan su tratamiento y recetas de la clínica que se compran en la propia farmacia.

## Positioning

La farmacia está dentro de la clínica. Las cadenas como Farmacorp (Farmaclub), Inkafarma (Inkaclub) o Cruz Verde premian solo la compra; este club premia también cuidarse: asistir a citas, vacunarse, completar tratamientos y comprar la receta emitida por la propia clínica.

## Operating Context

- El cliente presenta su tarjeta digital (código `UCB-XXXXXXXX` en QR) en caja. También se pueden registrar ventas sin tarjeta.
- Las recetas de la clínica tienen código (`RX-…`) y los medicamentos con receta obligatoria solo se venden con ella.
- Las acciones de salud (cita, vacuna, chequeo, tratamiento completado) las registra el personal con una referencia de la clínica.
- Moneda: bolivianos (Bs). Idioma: español de Bolivia.

## Capabilities and Constraints

- Ya implementado en el código: niveles con descuento y multiplicador, 1 punto por Bs 1 pagado, canje de hasta el 50% de una compra (1 punto = Bs 0,05), vencimiento a 12 meses con consumo FIFO, catálogo de recompensas (cupones, productos, servicios de la clínica), retos, recordatorios de recompra y bono de bienvenida.
- Roles: CLIENTE, CAJERO y ADMIN.
- Stack: Next.js 16 (Cache Components), Prisma 7 con Neon PostgreSQL, Better Auth y despliegue en Vercel.
- Por decidir: integración automática con el sistema clínico (por ahora el registro es manual) y el envío de notificaciones (correo, WhatsApp o SMS).
- **Por confirmar con la clínica:** porcentajes de descuento por nivel, multiplicadores (x1.25, x1.5, x2), puntos por acción de salud y los beneficios publicados de cada nivel ("entrega a domicilio sin costo", "atención prioritaria", "chequeo preventivo anual gratis"). Son valores provisionales del seed, editables en `TierConfig`, `LoyaltySettings` y `src/lib/loyalty/rules.ts`.

## Brand Commitments

- Nombre del programa: **Club Vital UCEBOL**, elegido por Claude a pedido del usuario. Se puede cambiar.
- Logo oficial de la Clínica Universitaria UCEBOL, proporcionado por el usuario: `public/marca/logo-clinica-ucebol.webp`. Es obligatorio.
- Colores de marca tomados del logo y de clinicaucebol.com: azul `#0C5496`, marino `#0D2E6E`, verde `#3D8C41`, naranja/ámbar `#E0A040`, azul web `#1565C0`.

## Evidence on Hand

- No hay testimonios, cifras de clientes, fotos de la farmacia ni del personal. No se deben inventar.
- Los productos y precios del seed son datos de prueba, no el inventario real.

## Product Principles

1. Premiar el cuidado de la salud, no solo el gasto.
2. Que el cajero cobre rápido: la fidelización no puede hacer más lenta la fila.
3. Claridad total con el dinero: el cliente siempre sabe cuántos puntos tiene, cuánto valen y cuándo vencen.
4. Funcionar para cualquier persona, desde un estudiante hasta un adulto mayor con tratamiento crónico.

## Accessibility & Inclusion

Hay adultos mayores y pacientes crónicos entre los usuarios: texto legible, buen contraste y botones grandes en celular. Objetivo: WCAG 2.2 AA.

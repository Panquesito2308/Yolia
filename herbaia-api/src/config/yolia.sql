-- --------------------------------------------------------
-- Host:                         gateway01.us-east-1.prod.aws.tidbcloud.com
-- Versión del servidor:         8.0.11-TiDB-v8.5.3-serverless - TiDB Server (Apache License 2.0) Community Edition, MySQL 8.0 compatible
-- SO del servidor:              linux
-- HeidiSQL Versión:             12.20.0.7320
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Volcando estructura de base de datos para yolia
CREATE DATABASE IF NOT EXISTS `yolia` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;
USE `yolia`;

-- Volcando estructura para tabla yolia.categorias
CREATE TABLE IF NOT EXISTS `categorias` (
  `id_categoria` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_categoria`) /*T![clustered_index] NONCLUSTERED */,
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=60006;

-- Volcando datos para la tabla yolia.categorias: ~15 rows (aproximadamente)
INSERT INTO `categorias` (`id_categoria`, `nombre`, `descripcion`, `created_at`, `updated_at`) VALUES
	(1, 'Digestiva', 'Plantas asociadas tradicionalmente con el bienestar estomacal', '2026-04-08 16:51:07', '2026-04-08 16:51:07'),
	(2, 'Calmante', 'Plantas relacionadas con relajación y descanso', '2026-04-08 16:51:07', '2026-04-08 16:51:07'),
	(3, 'Cicatrizante', 'Plantas usadas tradicionalmente para cuidado externo', '2026-04-08 16:51:07', '2026-04-08 16:51:07'),
	(4, 'Respiratoria', 'Plantas de uso tradicional en molestias respiratorias', '2026-04-08 16:51:07', '2026-04-08 16:51:07'),
	(5, 'Antiinflamatoria', 'Plantas usadas tradicionalmente en inflamación o golpes', '2026-04-08 16:51:07', '2026-04-08 16:51:07'),
	(30006, 'Analgésica', 'Plantas utilizadas tradicionalmente para ayudar a aliviar distintos tipos de dolor.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30007, 'Antibacteriana', 'Plantas asociadas tradicionalmente con actividad frente a algunas bacterias.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30008, 'Antifúngica', 'Plantas utilizadas tradicionalmente como apoyo frente a afecciones causadas por hongos.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30009, 'Antiviral', 'Plantas asociadas tradicionalmente con apoyo frente a algunas afecciones virales.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30010, 'Antioxidante', 'Plantas que contienen compuestos antioxidantes y ayudan a proteger las células.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30011, 'Diurética', 'Plantas utilizadas tradicionalmente para favorecer la eliminación de líquidos.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30012, 'Expectorante', 'Plantas utilizadas tradicionalmente para ayudar a expulsar flemas.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30013, 'Inmunológica', 'Plantas empleadas tradicionalmente como apoyo al sistema inmunológico.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30014, 'Dermatológica', 'Plantas utilizadas tradicionalmente para el cuidado de la piel.', '2026-07-29 01:15:21', '2026-07-29 01:15:21'),
	(30015, 'Relajante', 'Plantas utilizadas tradicionalmente para favorecer la relajación física y mental.', '2026-07-29 01:15:21', '2026-07-29 01:15:21');

-- Volcando estructura para tabla yolia.centros_investigacion
CREATE TABLE IF NOT EXISTS `centros_investigacion` (
  `id_centro` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `institucion` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo_contacto` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_centro`) /*T![clustered_index] NONCLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=60004;

-- Volcando datos para la tabla yolia.centros_investigacion: ~2 rows (aproximadamente)
INSERT INTO `centros_investigacion` (`id_centro`, `nombre`, `institucion`, `correo_contacto`, `telefono`, `activo`, `created_at`) VALUES
	(1, 'Centro Botánico Yolia', 'Yolia Investigación', 'investigacion@yolia.com', '9190000000', 1, '2026-06-08 19:23:41'),
	(30004, 'CIB PRUEBA', 'PRUEBA', 'rte563546@mdas.ck', '5645655312', 1, '2026-07-29 19:48:59');

-- Volcando estructura para tabla yolia.configuracion_sistema
CREATE TABLE IF NOT EXISTS `configuracion_sistema` (
  `id_configuracion` int NOT NULL AUTO_INCREMENT,
  `nombre_plataforma` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Yolia',
  `estado_sistema` enum('activo','mantenimiento','inactivo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'activo',
  `premium_activo` tinyint(1) NOT NULL DEFAULT '1',
  `notificaciones_revision` tinyint(1) NOT NULL DEFAULT '1',
  `advertencia_medica` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_actualizacion` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_configuracion`) /*T![clustered_index] CLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=30001;

-- Volcando datos para la tabla yolia.configuracion_sistema: ~1 rows (aproximadamente)
INSERT INTO `configuracion_sistema` (`id_configuracion`, `nombre_plataforma`, `estado_sistema`, `premium_activo`, `notificaciones_revision`, `advertencia_medica`, `fecha_actualizacion`, `created_at`, `updated_at`) VALUES
	(1, 'Yolia', 'activo', 1, 1, 'La información presentada en Yolia es de consulta y apoyo. No sustituye atención médica profesional, diagnóstico ni tratamiento.', '2026-08-06 13:39:25', '2026-08-06 13:34:03', '2026-08-06 13:39:25');

-- Volcando estructura para tabla yolia.favoritos
CREATE TABLE IF NOT EXISTS `favoritos` (
  `id_favorito` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `id_planta` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_favorito`) /*T![clustered_index] NONCLUSTERED */,
  UNIQUE KEY `unique_favorito` (`id_usuario`,`id_planta`),
  KEY `fk_favoritos_planta` (`id_planta`),
  CONSTRAINT `fk_favoritos_planta` FOREIGN KEY (`id_planta`) REFERENCES `plantas` (`id_planta`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_favoritos_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=180006;

-- Volcando datos para la tabla yolia.favoritos: ~6 rows (aproximadamente)
INSERT INTO `favoritos` (`id_favorito`, `id_usuario`, `id_planta`, `created_at`) VALUES
	(1, 3, 1, '2026-05-16 02:53:36'),
	(60006, 6, 4, '2026-07-23 22:13:06'),
	(60008, 6, 3, '2026-07-23 22:14:04'),
	(120006, 30007, 2, '2026-08-01 01:09:18'),
	(150006, 4, 1, '2026-08-06 08:00:22'),
	(150008, 4, 30005, '2026-08-06 08:00:24');

-- Volcando estructura para tabla yolia.historial_consultas
CREATE TABLE IF NOT EXISTS `historial_consultas` (
  `id_historial` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `id_planta` int NOT NULL,
  `fecha_consulta` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_historial`) /*T![clustered_index] NONCLUSTERED */,
  KEY `fk_historial_usuario` (`id_usuario`),
  KEY `fk_historial_planta` (`id_planta`),
  CONSTRAINT `fk_historial_planta` FOREIGN KEY (`id_planta`) REFERENCES `plantas` (`id_planta`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_historial_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Volcando datos para la tabla yolia.historial_consultas: ~0 rows (aproximadamente)

-- Volcando estructura para tabla yolia.imagenes_plantas
CREATE TABLE IF NOT EXISTS `imagenes_plantas` (
  `id_imagen` int NOT NULL AUTO_INCREMENT,
  `id_planta` int NOT NULL,
  `ruta_imagen` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_imagen`) /*T![clustered_index] NONCLUSTERED */,
  KEY `fk_imagenes_planta` (`id_planta`),
  CONSTRAINT `fk_imagenes_planta` FOREIGN KEY (`id_planta`) REFERENCES `plantas` (`id_planta`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=30004;

-- Volcando datos para la tabla yolia.imagenes_plantas: ~3 rows (aproximadamente)
INSERT INTO `imagenes_plantas` (`id_imagen`, `id_planta`, `ruta_imagen`, `descripcion`, `principal`, `created_at`) VALUES
	(1, 1, 'manzanilla.jpg', 'Imagen principal de manzanilla', 1, '2026-04-08 16:51:07'),
	(2, 2, 'hierbabuena.jpg', 'Imagen principal de hierbabuena', 1, '2026-04-08 16:51:07'),
	(3, 3, 'sabila.jpg', 'Imagen principal de sábila', 1, '2026-04-08 16:51:07');

-- Volcando estructura para tabla yolia.notificaciones
CREATE TABLE IF NOT EXISTS `notificaciones` (
  `id_notificacion` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `titulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mensaje` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum('revision','planta','investigador','centro','sistema') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'sistema',
  `prioridad` enum('baja','normal','alta') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'normal',
  `url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `leida` tinyint(1) NOT NULL DEFAULT '0',
  `fecha_lectura` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_notificacion`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_notificacion_usuario` (`id_usuario`,`leida`,`created_at`),
  CONSTRAINT `fk_notificacion_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=60001;

-- Volcando datos para la tabla yolia.notificaciones: ~2 rows (aproximadamente)
INSERT INTO `notificaciones` (`id_notificacion`, `id_usuario`, `titulo`, `mensaje`, `tipo`, `prioridad`, `url`, `leida`, `fecha_lectura`, `created_at`) VALUES
	(1, 4, 'Nueva planta por revisar', 'La planta "Árnica" fue enviada para revisión científica.', 'revision', 'alta', '/investigador/revisiones', 1, '2026-08-01 01:40:23', '2026-08-01 01:40:06'),
	(30001, 3, 'Planta aprobada', 'Perezlampio aprobó la planta "Árnica".', 'revision', 'normal', '/admin/revisiones', 1, '2026-08-01 02:11:12', '2026-08-01 02:10:59');

-- Volcando estructura para tabla yolia.pagos
CREATE TABLE IF NOT EXISTS `pagos` (
  `id_pago` int NOT NULL AUTO_INCREMENT,
  `id_pago_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_factura_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_intento_pago_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_sesion_checkout_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_suscripcion` int NOT NULL,
  `referencia_externa` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `monto` decimal(10,2) NOT NULL,
  `moneda` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MXN',
  `metodo_pago` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` enum('pendiente','en_proceso','aprobado','rechazado','cancelado','reembolsado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `fecha_pago` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `respuesta_stripe` json DEFAULT NULL,
  PRIMARY KEY (`id_pago`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_pagos_suscripcion_estado` (`id_suscripcion`,`estado`),
  UNIQUE KEY `uq_pago_stripe` (`id_pago_stripe`),
  CONSTRAINT `fk_pagos_suscripcion` FOREIGN KEY (`id_suscripcion`) REFERENCES `suscripciones` (`id_suscripcion`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=30001;

-- Volcando datos para la tabla yolia.pagos: ~1 rows (aproximadamente)
INSERT INTO `pagos` (`id_pago`, `id_pago_stripe`, `id_factura_stripe`, `id_intento_pago_stripe`, `id_sesion_checkout_stripe`, `id_suscripcion`, `referencia_externa`, `monto`, `moneda`, `metodo_pago`, `estado`, `fecha_pago`, `created_at`, `updated_at`, `respuesta_stripe`) VALUES
	(1, 'in_1U1INsFre65ctZ7Shk4lXOPN', 'in_1U1INsFre65ctZ7Shk4lXOPN', NULL, NULL, 30001, 'yolia_suscripcion_30001', 79.00, 'MXN', 'stripe', 'aprobado', '2026-08-06 03:54:21', '2026-08-06 04:54:28', '2026-08-06 04:54:28', '{"account_country": "MX", "account_name": "Entorno de prueba de Yolia", "account_tax_ids": null, "amount_due": 7900, "amount_overpaid": 0, "amount_paid": 7900, "amount_remaining": 0, "amount_shipping": 0, "application": null, "attempt_count": 0, "attempted": true, "auto_advance": false, "automatic_tax": {"disabled_reason": null, "enabled": false, "liability": null, "provider": null, "status": null}, "automatically_finalizes_at": null, "billing_reason": "subscription_create", "collection_method": "charge_automatically", "created": 1785988460, "currency": "mxn", "custom_fields": null, "customer": "cus_V0umYdsHLb7MFf", "customer_account": null, "customer_address": null, "customer_email": "franciscoeduardojimenezsanchez@gmail.com", "customer_name": "Lalo Jiménez", "customer_phone": null, "customer_shipping": null, "customer_tax_exempt": "none", "customer_tax_ids": [], "default_payment_method": null, "default_source": null, "default_tax_rates": [], "description": null, "discounts": [], "due_date": null, "effective_at": 1785988460, "ending_balance": 0, "footer": null, "from_invoice": null, "hosted_invoice_url": "https://invoice.stripe.com/i/acct_1U0aFmFre65ctZ7S/test_YWNjdF8xVTBhRm1GcmU2NWN0WjdTLF9WMUw0V3pPZHZvUVdiSXRvbzRhQ1g0aWprWmQyQXVpLDE3NjUyOTI2NA0200YZ6gOBCB?s=ap", "id": "in_1U1INsFre65ctZ7Shk4lXOPN", "invoice_pdf": "https://pay.stripe.com/invoice/acct_1U0aFmFre65ctZ7S/test_YWNjdF8xVTBhRm1GcmU2NWN0WjdTLF9WMUw0V3pPZHZvUVdiSXRvbzRhQ1g0aWprWmQyQXVpLDE3NjUyOTI2NA0200YZ6gOBCB/pdf?s=ap", "issuer": {"type": "self"}, "last_finalization_error": null, "latest_revision": null, "lines": {"data": [{"amount": 7900, "currency": "mxn", "description": "1 × Yolia Premium (at $79.00 / month)", "discount_amounts": [], "discountable": true, "discounts": [], "id": "il_1U1INsFre65ctZ7SjzEFtah9", "invoice": "in_1U1INsFre65ctZ7Shk4lXOPN", "livemode": false, "metadata": {"id_plan": "1", "id_suscripcion_local": "30001", "id_usuario": "4"}, "object": "line_item", "parent": {"invoice_item_details": null, "subscription_item_details": {"invoice_item": null, "proration": false, "proration_details": {"credited_items": null}, "subscription": "sub_1U1INuFre65ctZ7ShcXf45Gu", "subscription_item": "si_V1L4d3Bm4JM8Av"}, "type": "subscription_item_details"}, "period": {"end": 1788666860, "start": 1785988460}, "pretax_credit_amounts": [], "pricing": {"price_details": {"price": "price_1U0nK8Fre65ctZ7SgvbY3e7M", "product": "prod_V0oyLvmPCdBAr8"}, "type": "price_details", "unit_amount_decimal": "7900"}, "quantity": 1, "quantity_decimal": "1", "subtotal": 7900, "taxes": []}], "has_more": false, "object": "list", "total_count": 1, "url": "/v1/invoices/in_1U1INsFre65ctZ7Shk4lXOPN/lines"}, "livemode": false, "metadata": {}, "next_payment_attempt": null, "number": "1S549WP6-0002", "object": "invoice", "on_behalf_of": null, "parent": {"quote_details": null, "subscription_details": {"metadata": {"id_plan": "1", "id_suscripcion_local": "30001", "id_usuario": "4"}, "subscription": "sub_1U1INuFre65ctZ7ShcXf45Gu"}, "type": "subscription_details"}, "payment_settings": {"default_mandate": null, "payment_method_options": {"acss_debit": null, "bancontact": null, "card": {"request_three_d_secure": "automatic"}, "customer_balance": null, "konbini": null, "payto": null, "pix": null, "sepa_debit": null, "upi": null, "us_bank_account": null}, "payment_method_types": null}, "period_end": 1785988460, "period_start": 1785988460, "post_payment_credit_notes_amount": 0, "pre_payment_credit_notes_amount": 0, "receipt_number": null, "rendering": null, "shipping_cost": null, "shipping_details": null, "starting_balance": 0, "statement_descriptor": null, "status": "paid", "status_transitions": {"finalized_at": 1785988460, "marked_uncollectible_at": null, "paid_at": 1785988461, "voided_at": null}, "subtotal": 7900, "subtotal_excluding_tax": 7900, "test_clock": null, "total": 7900, "total_discount_amounts": [], "total_excluding_tax": 7900, "total_pretax_credit_amounts": [], "total_taxes": [], "webhooks_delivered_at": 1785988460}');

-- Volcando estructura para tabla yolia.password_resets
CREATE TABLE IF NOT EXISTS `password_resets` (
  `id_reset` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `used` tinyint(1) DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_reset`) /*T![clustered_index] NONCLUSTERED */,
  KEY `fk_password_resets_usuario` (`id_usuario`),
  CONSTRAINT `fk_password_resets_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=12;

-- Volcando datos para la tabla yolia.password_resets: ~0 rows (aproximadamente)

-- Volcando estructura para tabla yolia.planes
CREATE TABLE IF NOT EXISTS `planes` (
  `id_plan` int NOT NULL AUTO_INCREMENT,
  `id_precio_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `precio` decimal(10,2) NOT NULL,
  `moneda` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MXN',
  `duracion_dias` int NOT NULL DEFAULT '30',
  `escaneos_ilimitados` tinyint(1) NOT NULL DEFAULT '0',
  `sin_anuncios` tinyint(1) NOT NULL DEFAULT '0',
  `ia_premium` tinyint(1) NOT NULL DEFAULT '0',
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_plan`) /*T![clustered_index] CLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=30001;

-- Volcando datos para la tabla yolia.planes: ~1 rows (aproximadamente)
INSERT INTO `planes` (`id_plan`, `id_precio_stripe`, `nombre`, `descripcion`, `precio`, `moneda`, `duracion_dias`, `escaneos_ilimitados`, `sin_anuncios`, `ia_premium`, `activo`, `created_at`, `updated_at`) VALUES
	(1, NULL, 'Yolia Premium Mensual', 'Acceso completo a las funciones Premium de Yolia.', 79.00, 'MXN', 30, 1, 1, 1, 1, '2026-08-02 05:09:25', '2026-08-02 05:09:25');

-- Volcando estructura para tabla yolia.planta_traducciones
CREATE TABLE IF NOT EXISTS `planta_traducciones` (
  `id_traduccion` int NOT NULL AUTO_INCREMENT,
  `id_planta` int NOT NULL,
  `idioma` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_mostrado` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `beneficios` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `consumo` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `advertencias` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_traduccion`) /*T![clustered_index] NONCLUSTERED */,
  UNIQUE KEY `uq_planta_idioma` (`id_planta`,`idioma`),
  CONSTRAINT `fk_traducciones_planta` FOREIGN KEY (`id_planta`) REFERENCES `plantas` (`id_planta`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=30005;

-- Volcando datos para la tabla yolia.planta_traducciones: ~4 rows (aproximadamente)
INSERT INTO `planta_traducciones` (`id_traduccion`, `id_planta`, `idioma`, `nombre_mostrado`, `descripcion`, `beneficios`, `consumo`, `advertencias`, `created_at`, `updated_at`) VALUES
	(1, 1, 'es', 'Manzanilla', 'La manzanilla es una planta medicinal ampliamente conocida por su uso tradicional en infusiones.', 'Suele asociarse con relajación, descanso y bienestar digestivo.', 'Se consume principalmente en infusión.', 'No sustituye atención médica profesional. Revisar alergias y consumo responsable.', '2026-04-08 16:51:07', '2026-04-08 16:51:07'),
	(2, 2, 'es', 'Hierbabuena', 'La hierbabuena es una hierba aromática utilizada tradicionalmente en infusiones y otros preparados herbales.', 'Suele asociarse con bienestar digestivo y frescura herbal.', 'Se consume en té, infusión y otras preparaciones tradicionales.', 'No sustituye atención médica profesional. Consumir con responsabilidad.', '2026-04-08 16:51:07', '2026-04-08 16:51:07'),
	(3, 3, 'es', 'Sábila', 'La sábila es una planta conocida por el uso tradicional de su gel en aplicaciones externas.', 'Se asocia con cuidado de la piel y uso tópico tradicional.', 'Su uso más común es externo, aunque existen otras preparaciones tradicionales.', 'No sustituye atención médica profesional. Usar con precaución y revisar sensibilidad.', '2026-04-08 16:51:07', '2026-04-08 16:51:07'),
	(4, 2, 'tz', 'Tom pimil / Wotorox / Wena', 'Te tom pimil ya xch’i ta sikil k’inal, yaxik yabenal, ch’in swotsikal ya xch’i-to.', 'Betik chameilil smakoj ch’ich’ tsanel.', 'Ya yich’ payel sok k’ajk’et waj. Teme bulane ya yich’ siktesel tebuk.', 'Ja’ smelol ya xk’an ta nopel. Ma’yuk sustituto yu’un atención médica.', '2026-04-08 16:51:07', '2026-04-08 16:51:07');

-- Volcando estructura para tabla yolia.plantas
CREATE TABLE IF NOT EXISTS `plantas` (
  `id_planta` int NOT NULL AUTO_INCREMENT,
  `nombre_comun` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_cientifico` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `familia_botanica` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_categoria` int NOT NULL,
  `imagen_principal` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `habitat` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `distribucion_geografica` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `indicaciones` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `beneficios` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `parte_utilizada` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `preparacion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `administracion` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dosis` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contraindicaciones` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `efectos_secundarios` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `interacciones` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `embarazo_lactancia` enum('permitido','precaucion','no_recomendado','consultar_medico') COLLATE utf8mb4_unicode_ci DEFAULT 'consultar_medico',
  `nivel_evidencia` enum('tradicional','preliminar','moderada','solida') COLLATE utf8mb4_unicode_ci DEFAULT 'tradicional',
  `presentaciones` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `estado_revision` enum('borrador','pendiente_revision','aprobada','rechazada') COLLATE utf8mb4_unicode_ci DEFAULT 'borrador',
  `aprobado_por` int DEFAULT NULL,
  `fecha_aprobacion` datetime DEFAULT NULL,
  `observaciones_revision` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_planta`) /*T![clustered_index] NONCLUSTERED */,
  KEY `fk_plantas_categoria` (`id_categoria`),
  CONSTRAINT `fk_plantas_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=90005;

-- Volcando datos para la tabla yolia.plantas: ~5 rows (aproximadamente)
INSERT INTO `plantas` (`id_planta`, `nombre_comun`, `nombre_cientifico`, `familia_botanica`, `descripcion`, `id_categoria`, `imagen_principal`, `habitat`, `distribucion_geografica`, `indicaciones`, `beneficios`, `parte_utilizada`, `preparacion`, `administracion`, `dosis`, `contraindicaciones`, `efectos_secundarios`, `interacciones`, `embarazo_lactancia`, `nivel_evidencia`, `presentaciones`, `created_at`, `updated_at`, `estado_revision`, `aprobado_por`, `fecha_aprobacion`, `observaciones_revision`) VALUES
	(1, 'Manzanilla', 'Matricaria chamomilla', NULL, NULL, 2, 'manzanilla.jpg', 'Crece en climas templados y suelos bien drenados.', NULL, 'Malestares digestivos leves, relajación y uso tradicional calmante.', NULL, 'Flores', 'Hervir una taza de agua, agregar flores de manzanilla, dejar reposar unos minutos y colar.', 'Vía oral', 'Una taza según uso tradicional', NULL, NULL, NULL, 'consultar_medico', 'tradicional', NULL, '2026-04-08 16:51:07', '2026-06-08 19:19:51', 'aprobada', 3, '2026-06-08 13:19:51', 'si'),
	(2, 'Hierbabuena', 'Mentha spicata', NULL, NULL, 1, 'hierbabuena.jpg', 'Crece en clima fresco y húmedo; suele cultivarse en huertos y macetas.', NULL, 'Uso tradicional en malestares digestivos y disentería.', NULL, 'Hojas', 'Se ponen a hervir las hojas con agua. En algunas preparaciones tradicionales se combina con tortilla quemada; se deja enfriar un poco y se toma en té.', 'Vía oral', 'Un vaso al día', NULL, NULL, NULL, 'consultar_medico', 'tradicional', NULL, '2026-04-08 16:51:07', '2026-06-09 04:35:48', 'aprobada', 4, '2026-06-08 22:35:48', NULL),
	(3, 'Sábila', 'Aloe vera', NULL, NULL, 3, 'sabila.jpg', 'Se adapta a climas cálidos y secos; requiere buena luz y poco riego.', NULL, 'Uso tradicional en el cuidado externo de la piel.', NULL, 'Gel de la hoja', 'Lavar la hoja, cortarla y extraer el gel para uso externo tradicional.', 'Uso externo', 'Aplicación según uso tradicional', NULL, NULL, NULL, 'consultar_medico', 'tradicional', NULL, '2026-04-08 16:51:07', '2026-06-08 19:19:46', 'aprobada', 3, '2026-06-08 13:19:46', 'si'),
	(4, 'Ruda', 'Ruta graveolens', 'Rutaceae', 'Planta aromática perenne de hojas pequeñas verde azuladas y olor intenso. Es usada tradicionalmente en remedios populares, aunque requiere precaución por su posible toxicidad.\r\n', 2, 'planta_1785277146950.jpeg', 'Crece en climas templados y cálidos, en suelos bien drenados y con buena exposición al sol. Puede cultivarse en jardines, huertos familiares y zonas secas.\r\n', 'Originaria de la región mediterránea. Actualmente se cultiva en distintas regiones de Europa, América Latina y México como planta medicinal y ornamental.\r\n', 'Tradicionalmente se ha usado para molestias digestivas leves, cólicos, nerviosismo y malestares menstruales. Su uso debe ser moderado y supervisado.\r\n', 'Se le atribuyen propiedades digestivas, antiespasmódicas y calmantes dentro de la medicina tradicional.\r\n', 'Hojas y tallos tiernos.', 'En uso tradicional se prepara en infusión con una pequeña cantidad de hojas. No se recomienda su consumo frecuente ni en concentraciones altas.\r\n', 'Uso tradicional oral o externo. Debe evitarse la automedicación y consultar a un profesional antes de consumirla.\r\n', 'No establecida de forma segura. Usar con mucha precaución y evitar dosis altas.\r\n', 'No usar durante embarazo, lactancia ni en niños. Evitar en personas con enfermedades hepáticas, renales o bajo tratamiento médico sin supervisión profesional.\r\n', 'Puede causar irritación gastrointestinal, mareos, vómito, sensibilidad en la piel y otros efectos tóxicos si se usa en exceso.\r\n', 'Puede interactuar con medicamentos y aumentar riesgos si se combina con tratamientos médicos. Consultar a un profesional de salud.\r\n', 'no_recomendado', 'tradicional', 'Infusión tradicional, macerado, uso externo en baños o cataplasmas.', '2026-06-09 04:35:07', '2026-07-30 03:37:20', 'aprobada', 4, '2026-07-30 03:37:20', NULL),
	(30005, 'Árnica', 'Heterotheca inuloides', 'Asteraceae', 'La árnica mexicana es una planta medicinal originaria de México, ampliamente utilizada en la medicina tradicional por sus propiedades antiinflamatorias y analgésicas. Sus flores amarillas son la parte más utilizada y generalmente se emplea para uso externo.', 5, 'planta_1785277608661.jpeg', 'Crece en zonas montañosas, bosques de pino-encino, praderas y terrenos abiertos con buena exposición al sol.', 'Es nativa de México y se encuentra principalmente en los estados del centro y sur del país, como Estado de México, Puebla, Hidalgo, Oaxaca y Chiapas.', 'Se utiliza tradicionalmente para aliviar golpes, moretones, inflamación muscular, torceduras, dolor articular y contusiones.', 'Disminuye la inflamación. Ayuda a reducir el dolor muscular. Favorece la recuperación de golpes y hematomas. Contribuye a aliviar torceduras y esguinces leves.', 'Flores', 'Las flores se utilizan para preparar infusiones destinadas al uso externo o para elaborar pomadas, aceites y compresas.', 'Uso tópico mediante pomadas, geles, aceites o compresas.', 'Aplicar sobre la zona afectada de dos a tres veces al día. No aplicar sobre heridas abiertas.', 'No utilizar sobre heridas abiertas ni en personas con alergia a plantas de la familia Asteraceae.', 'Puede provocar irritación o dermatitis en personas sensibles.', 'No se han documentado interacciones importantes cuando se utiliza de forma tópica.', 'precaucion', 'preliminar', 'Pomada, Gel, Aceite, Tintura, Compresas', '2026-07-28 22:26:49', '2026-08-01 02:10:59', 'aprobada', 4, '2026-08-01 02:10:59', NULL);

-- Volcando estructura para tabla yolia.plantas_categorias
CREATE TABLE IF NOT EXISTS `plantas_categorias` (
  `id_planta` int NOT NULL,
  `id_categoria` int NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_planta`,`id_categoria`) /*T![clustered_index] CLUSTERED */,
  KEY `fk_plantas_categorias_categoria` (`id_categoria`),
  CONSTRAINT `fk_plantas_categorias_planta` FOREIGN KEY (`id_planta`) REFERENCES `plantas` (`id_planta`) ON DELETE CASCADE,
  CONSTRAINT `fk_plantas_categorias_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Volcando datos para la tabla yolia.plantas_categorias: ~5 rows (aproximadamente)
INSERT INTO `plantas_categorias` (`id_planta`, `id_categoria`, `created_at`) VALUES
	(1, 2, '2026-07-29 01:18:19'),
	(2, 1, '2026-07-29 01:18:19'),
	(3, 3, '2026-07-29 01:18:19'),
	(4, 2, '2026-07-29 01:18:19'),
	(30005, 5, '2026-08-01 01:39:52');

-- Volcando estructura para tabla yolia.plantas_sintomas
CREATE TABLE IF NOT EXISTS `plantas_sintomas` (
  `id_planta_sintoma` int NOT NULL AUTO_INCREMENT,
  `id_planta` int NOT NULL,
  `id_sintoma` int NOT NULL,
  `observacion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_planta_sintoma`) /*T![clustered_index] NONCLUSTERED */,
  UNIQUE KEY `unique_planta_sintoma` (`id_planta`,`id_sintoma`),
  KEY `id_sintoma` (`id_sintoma`),
  CONSTRAINT `plantas_sintomas_ibfk_1` FOREIGN KEY (`id_planta`) REFERENCES `plantas` (`id_planta`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `plantas_sintomas_ibfk_2` FOREIGN KEY (`id_sintoma`) REFERENCES `sintomas` (`id_sintoma`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=150005;

-- Volcando datos para la tabla yolia.plantas_sintomas: ~5 rows (aproximadamente)
INSERT INTO `plantas_sintomas` (`id_planta_sintoma`, `id_planta`, `id_sintoma`, `observacion`) VALUES
	(30005, 4, 1, NULL),
	(30007, 4, 2, NULL),
	(30009, 4, 6, NULL),
	(30011, 4, 3, NULL),
	(120005, 30005, 3, NULL);

-- Volcando estructura para tabla yolia.revisiones_plantas
CREATE TABLE IF NOT EXISTS `revisiones_plantas` (
  `id_revision` int NOT NULL AUTO_INCREMENT,
  `id_planta` int NOT NULL,
  `id_investigador` int NOT NULL,
  `id_centro` int DEFAULT NULL,
  `estado` enum('pendiente','aprobada','rechazada') COLLATE utf8mb4_unicode_ci DEFAULT 'pendiente',
  `observaciones` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_revision` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_revision`) /*T![clustered_index] NONCLUSTERED */,
  KEY `id_planta` (`id_planta`),
  KEY `id_investigador` (`id_investigador`),
  KEY `id_centro` (`id_centro`),
  CONSTRAINT `revisiones_plantas_ibfk_1` FOREIGN KEY (`id_planta`) REFERENCES `plantas` (`id_planta`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `revisiones_plantas_ibfk_2` FOREIGN KEY (`id_investigador`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `revisiones_plantas_ibfk_3` FOREIGN KEY (`id_centro`) REFERENCES `centros_investigacion` (`id_centro`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=90005;

-- Volcando datos para la tabla yolia.revisiones_plantas: ~6 rows (aproximadamente)
INSERT INTO `revisiones_plantas` (`id_revision`, `id_planta`, `id_investigador`, `id_centro`, `estado`, `observaciones`, `fecha_revision`) VALUES
	(1, 3, 3, NULL, 'aprobada', 'si', '2026-06-08 19:19:46'),
	(2, 1, 3, NULL, 'aprobada', 'si', '2026-06-08 19:19:51'),
	(3, 4, 4, NULL, 'aprobada', 'Aprobado por', '2026-06-09 04:35:45'),
	(4, 2, 4, NULL, 'aprobada', NULL, '2026-06-09 04:35:48'),
	(30005, 4, 4, NULL, 'aprobada', NULL, '2026-07-30 03:37:20'),
	(60005, 30005, 4, NULL, 'aprobada', NULL, '2026-08-01 02:10:59');

-- Volcando estructura para tabla yolia.sintomas
CREATE TABLE IF NOT EXISTS `sintomas` (
  `id_sintoma` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tipo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_sintoma`) /*T![clustered_index] NONCLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=60011;

-- Volcando datos para la tabla yolia.sintomas: ~57 rows (aproximadamente)
INSERT INTO `sintomas` (`id_sintoma`, `nombre`, `descripcion`, `tipo`, `activo`, `created_at`) VALUES
	(1, 'Dolor de estómago', 'Molestia o dolor en la zona abdominal.', 'Digestivo', 1, '2026-06-06 18:05:38'),
	(2, 'Náuseas', 'Sensación de ganas de vomitar.', 'Digestivo', 1, '2026-06-06 18:05:38'),
	(3, 'Inflamación', 'Hinchazón o inflamación corporal o digestiva.', 'Dolor e inflamación', 1, '2026-06-06 18:05:38'),
	(4, 'Tos', 'Expulsión brusca de aire por irritación de garganta o vías respiratorias.', 'Respiratorio', 1, '2026-06-06 18:05:38'),
	(5, 'Dolor de cabeza', 'Molestia o dolor en la cabeza.', 'Dolor e inflamación', 1, '2026-06-06 18:05:38'),
	(6, 'Estrés', 'Sensación de tensión física o emocional.', 'Sistema nervioso', 1, '2026-06-06 18:05:38'),
	(7, 'Insomnio', 'Dificultad para dormir.', 'Sistema nervioso', 1, '2026-06-06 18:05:38'),
	(8, 'Heridas leves', 'Lesiones superficiales en la piel.', 'Piel', 1, '2026-06-06 18:05:38'),
	(9, 'Irritación de garganta', 'Molestia, ardor o dolor en garganta.', 'Respiratorio', 1, '2026-06-06 18:05:38'),
	(10, 'Diarrea', 'Evacuaciones líquidas o frecuentes.', 'Digestivo', 1, '2026-06-06 18:05:38'),
	(11, 'Gastritis', 'Inflamación del revestimiento del estómago.', 'Digestivo', 1, '2026-07-29 01:04:34'),
	(12, 'Colitis', 'Inflamación del colon que provoca dolor abdominal.', 'Digestivo', 1, '2026-07-29 01:04:34'),
	(13, 'Estreñimiento', 'Dificultad para evacuar.', 'Digestivo', 1, '2026-07-29 01:04:34'),
	(14, 'Vómito', 'Expulsión del contenido del estómago.', 'Digestivo', 1, '2026-07-29 01:04:34'),
	(15, 'Acidez', 'Sensación de ardor causada por reflujo gástrico.', 'Digestivo', 1, '2026-07-29 01:04:34'),
	(16, 'Indigestión', 'Malestar digestivo después de comer.', 'Digestivo', 1, '2026-07-29 01:04:34'),
	(17, 'Gases', 'Acumulación excesiva de gases intestinales.', 'Digestivo', 1, '2026-07-29 01:04:34'),
	(18, 'Cólicos', 'Dolor abdominal provocado por espasmos.', 'Digestivo', 1, '2026-07-29 01:04:34'),
	(19, 'Gripa', 'Infección viral de las vías respiratorias.', 'Respiratorio', 1, '2026-07-29 01:04:34'),
	(20, 'Resfriado', 'Infección respiratoria leve.', 'Respiratorio', 1, '2026-07-29 01:04:34'),
	(21, 'Congestión nasal', 'Obstrucción de las fosas nasales.', 'Respiratorio', 1, '2026-07-29 01:04:34'),
	(22, 'Dolor de garganta', 'Dolor al tragar o hablar.', 'Respiratorio', 1, '2026-07-29 01:04:34'),
	(23, 'Flemas', 'Acumulación de mucosidad en las vías respiratorias.', 'Respiratorio', 1, '2026-07-29 01:04:34'),
	(24, 'Asma', 'Dificultad para respirar causada por inflamación bronquial.', 'Respiratorio', 1, '2026-07-29 01:04:34'),
	(25, 'Bronquitis', 'Inflamación de los bronquios.', 'Respiratorio', 1, '2026-07-29 01:04:34'),
	(26, 'Dolor muscular', 'Molestia en músculos o tendones.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(27, 'Dolor articular', 'Dolor en las articulaciones.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(28, 'Dolor de espalda', 'Dolor en la región lumbar o dorsal.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(29, 'Dolor de cuello', 'Dolor o rigidez en el cuello.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(30, 'Dolor de rodilla', 'Dolor localizado en la rodilla.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(31, 'Migraña', 'Dolor intenso de cabeza acompañado de otros síntomas.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(32, 'Golpes', 'Contusiones provocadas por impactos.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(33, 'Moretones', 'Hematomas por golpes.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(34, 'Torceduras', 'Lesión de ligamentos por movimiento brusco.', 'Dolor e inflamación', 1, '2026-07-29 01:04:34'),
	(35, 'Quemaduras leves', 'Lesiones superficiales causadas por calor.', 'Piel', 1, '2026-07-29 01:04:34'),
	(36, 'Picaduras de insectos', 'Lesiones provocadas por insectos.', 'Piel', 1, '2026-07-29 01:04:34'),
	(37, 'Irritación de la piel', 'Enrojecimiento o inflamación cutánea.', 'Piel', 1, '2026-07-29 01:04:34'),
	(38, 'Comezón', 'Sensación que provoca rascarse.', 'Piel', 1, '2026-07-29 01:04:34'),
	(39, 'Acné', 'Afección inflamatoria de la piel.', 'Piel', 1, '2026-07-29 01:04:34'),
	(40, 'Hongos', 'Infecciones causadas por hongos.', 'Piel', 1, '2026-07-29 01:04:34'),
	(41, 'Eczema', 'Inflamación crónica de la piel.', 'Piel', 1, '2026-07-29 01:04:34'),
	(42, 'Ansiedad', 'Sensación constante de preocupación o miedo.', 'Sistema nervioso', 1, '2026-07-29 01:04:34'),
	(43, 'Nerviosismo', 'Estado de tensión emocional.', 'Sistema nervioso', 1, '2026-07-29 01:04:34'),
	(44, 'Fatiga', 'Sensación persistente de cansancio.', 'Sistema nervioso', 1, '2026-07-29 01:04:34'),
	(45, 'Cansancio', 'Falta de energía física o mental.', 'Sistema nervioso', 1, '2026-07-29 01:04:34'),
	(46, 'Presión alta', 'Elevación de la presión arterial.', 'Cardiovascular', 1, '2026-07-29 01:04:34'),
	(47, 'Presión baja', 'Disminución de la presión arterial.', 'Cardiovascular', 1, '2026-07-29 01:04:34'),
	(48, 'Mala circulación', 'Problemas en el flujo sanguíneo.', 'Cardiovascular', 1, '2026-07-29 01:04:34'),
	(49, 'Infección urinaria', 'Infección en las vías urinarias.', 'Urinario', 1, '2026-07-29 01:04:34'),
	(50, 'Retención de líquidos', 'Acumulación excesiva de líquidos.', 'Urinario', 1, '2026-07-29 01:04:34'),
	(51, 'Cólicos menstruales', 'Dolor asociado al periodo menstrual.', 'Salud femenina', 1, '2026-07-29 01:04:34'),
	(52, 'Menstruación irregular', 'Alteraciones en el ciclo menstrual.', 'Salud femenina', 1, '2026-07-29 01:04:34'),
	(53, 'Síntomas de menopausia', 'Molestias relacionadas con la menopausia.', 'Salud femenina', 1, '2026-07-29 01:04:34'),
	(54, 'Fiebre', 'Elevación de la temperatura corporal.', 'General', 1, '2026-07-29 01:04:34'),
	(55, 'Mareo', 'Sensación de pérdida del equilibrio.', 'General', 1, '2026-07-29 01:04:34'),
	(56, 'Debilidad', 'Disminución de la fuerza física.', 'General', 1, '2026-07-29 01:04:34'),
	(57, 'Falta de apetito', 'Disminución del deseo de comer.', 'General', 1, '2026-07-29 01:04:34');

-- Volcando estructura para tabla yolia.suscripciones
CREATE TABLE IF NOT EXISTS `suscripciones` (
  `id_suscripcion` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `id_plan` int NOT NULL,
  `proveedor` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'stripe',
  `id_cliente_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_precio_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_suscripcion_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` enum('pendiente','autorizada','activa','pausada','cancelada','vencida') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `fecha_inicio` datetime DEFAULT NULL,
  `fecha_fin` datetime DEFAULT NULL,
  `renovacion_automatica` tinyint(1) NOT NULL DEFAULT '1',
  `customer_email` varchar(190) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_suscripcion`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_suscripciones_usuario_estado` (`id_usuario`,`estado`),
  KEY `fk_suscripciones_plan` (`id_plan`),
  UNIQUE KEY `uq_suscripcion_stripe` (`id_suscripcion_stripe`),
  CONSTRAINT `fk_suscripciones_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE,
  CONSTRAINT `fk_suscripciones_plan` FOREIGN KEY (`id_plan`) REFERENCES `planes` (`id_plan`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=90001;

-- Volcando datos para la tabla yolia.suscripciones: ~4 rows (aproximadamente)
INSERT INTO `suscripciones` (`id_suscripcion`, `id_usuario`, `id_plan`, `proveedor`, `id_cliente_stripe`, `id_precio_stripe`, `id_suscripcion_stripe`, `estado`, `fecha_inicio`, `fecha_fin`, `renovacion_automatica`, `customer_email`, `created_at`, `updated_at`) VALUES
	(1, 4, 1, 'stripe', 'cus_V0umYdsHLb7MFf', 'price_1U0nK8Fre65ctZ7SgvbY3e7M', 'sub_1U0sybFre65ctZ7SBa26IsJx', 'activa', '2026-08-05 00:46:31', '2026-09-05 00:46:31', 0, 'franciscoeduardojimenezsanchez@gmail.com', '2026-08-05 00:44:50', '2026-08-06 04:51:37'),
	(30001, 4, 1, 'stripe', 'cus_V0umYdsHLb7MFf', 'price_1U0nK8Fre65ctZ7SgvbY3e7M', 'sub_1U1INuFre65ctZ7ShcXf45Gu', 'activa', '2026-08-06 03:54:20', '2026-09-06 03:54:20', 0, 'franciscoeduardojimenezsanchez@gmail.com', '2026-08-06 03:53:45', '2026-08-06 04:55:03'),
	(60001, 30007, 1, 'stripe', 'cus_V1LrvvCQ78IQ5C', 'price_1U0nK8Fre65ctZ7SgvbY3e7M', NULL, 'pendiente', NULL, NULL, 1, 'luismiranda4017@gmail.com', '2026-08-06 04:44:07', '2026-08-06 04:44:07'),
	(60002, 30007, 1, 'stripe', 'cus_V1LrvvCQ78IQ5C', 'price_1U0nK8Fre65ctZ7SgvbY3e7M', NULL, 'pendiente', NULL, NULL, 1, 'luismiranda4017@gmail.com', '2026-08-06 04:44:55', '2026-08-06 04:44:55');

-- Volcando estructura para tabla yolia.usuarios
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_registro` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `telefono` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rol` enum('usuario','admin','investigador') COLLATE utf8mb4_unicode_ci DEFAULT 'usuario',
  `estado` enum('activo','bloqueado') COLLATE utf8mb4_unicode_ci DEFAULT 'activo',
  `id_centro` int DEFAULT NULL,
  `es_premium` tinyint(1) DEFAULT '0',
  `fecha_inicio_premium` datetime DEFAULT NULL,
  `fecha_fin_premium` datetime DEFAULT NULL,
  `google_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `proveedor_auth` enum('local','google','apple') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'local',
  `id_cliente_stripe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_usuario`) /*T![clustered_index] NONCLUSTERED */,
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `telefono` (`telefono`),
  UNIQUE KEY `google_id` (`google_id`),
  KEY `fk_usuarios_centro` (`id_centro`),
  CONSTRAINT `fk_usuarios_centro` FOREIGN KEY (`id_centro`) REFERENCES `centros_investigacion` (`id_centro`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=90007;

-- Volcando datos para la tabla yolia.usuarios: ~5 rows (aproximadamente)
INSERT INTO `usuarios` (`id_usuario`, `nombre`, `email`, `password`, `fecha_registro`, `updated_at`, `telefono`, `avatar`, `rol`, `estado`, `id_centro`, `es_premium`, `fecha_inicio_premium`, `fecha_fin_premium`, `google_id`, `proveedor_auth`, `id_cliente_stripe`) VALUES
	(3, 'Francisco Eduardo', 'lalitojim21@gmail.com', '$2b$10$Gq5LWIxJ9agy3gy69dNY0.WBkbYcl3XHtQntf3AvIr2Qrpy38jc96', '2026-04-18 05:11:31', '2026-06-09 04:21:37', '9191134816', 'avatar_1778908570605.jpg', 'admin', 'activo', NULL, 0, NULL, NULL, NULL, 'local', NULL),
	(4, 'Lalo Jiménez', 'franciscoeduardojimenezsanchez@gmail.com', '$2b$10$Glr.CIu06GvW5aOjMM5AlukVC43pdzW0a0cqHAc.FaYdrmHwv9JCC', '2026-06-09 04:20:58', '2026-08-06 04:55:03', '9191234567', 'uploads/avatars/avatar-4-1785542689136.jpg', 'usuario', 'activo', 1, 1, '2026-08-06 03:54:20', '2026-09-06 03:54:20', '110132563725772703823', 'google', 'cus_V0umYdsHLb7MFf'),
	(6, 'Sara Jiménez', 'sariji458@gmail.com', NULL, '2026-07-23 05:31:18', '2026-08-05 15:37:15', NULL, 'avatar_1785670494406.jpeg', 'usuario', 'activo', NULL, 0, NULL, NULL, '105223527744572127963', 'google', NULL),
	(30007, 'luis adrian', 'luismiranda4017@gmail.com', '$2b$10$BPbQLuyvMLI.8nzcNceeQe/5QZQIVeIvOvRCj6XJ4ZtklGLCgyNNW', '2026-07-29 18:45:32', '2026-08-06 04:44:07', '9191805668', 'avatar_1785541269263.png', 'usuario', 'activo', NULL, 0, NULL, NULL, NULL, 'local', 'cus_V1LrvvCQ78IQ5C'),
	(60007, 'maria juana', 'maria11@gmail.com', '$2b$10$8F6.5eo.Xgoibf5FpMuvCuugxlnNegcBRrEhQs.kd5.1KWfR89/cO', '2026-07-30 02:58:34', '2026-07-30 02:58:34', '9191708907', NULL, 'usuario', 'activo', NULL, 0, NULL, NULL, NULL, 'local', NULL);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;

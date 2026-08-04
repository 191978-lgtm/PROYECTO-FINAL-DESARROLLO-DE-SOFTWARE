-- ============================================================
-- PLADDES - Plataforma Web TUPA UNSAAC
-- Script de base de datos: estructura de tablas
-- Generado desde el modelo real (Sequelize -> MySQL/MariaDB)
-- Motor: InnoDB | Charset: utf8mb4
-- Universidad Nacional de San Antonio Abad del Cusco
-- Desarrollo de Software I - 2026-I
-- ============================================================

CREATE DATABASE IF NOT EXISTS pladdes_tupa CHARACTER SET utf8mb4;
USE pladdes_tupa;


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `dependencia`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `dependencia` (
  `id_dependencia` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `tipo` enum('facultad','oficina','escuela','vicerrectorado') DEFAULT 'oficina',
  `id_padre` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_dependencia`),
  KEY `id_padre` (`id_padre`),
  CONSTRAINT `dependencia_ibfk_1` FOREIGN KEY (`id_padre`) REFERENCES `dependencia` (`id_dependencia`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `dependencia` WRITE;
/*!40000 ALTER TABLE `dependencia` DISABLE KEYS */;
INSERT INTO `dependencia` VALUES
(1,'Secretaría General','Unidad de Trámite Documentario y Grados/Títulos','oficina',NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(2,'VRAC','Vicerrectorado Académico','vicerrectorado',NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(3,'DIGA','Dirección General de Administración','oficina',NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(4,'UTH','Unidad de Talento Humano','oficina',NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(5,'Facultad de Ingeniería Informática y de Sistemas','FIEIM','facultad',NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19');
/*!40000 ALTER TABLE `dependencia` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `documento_adjunto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `documento_adjunto` (
  `id_documento` int(11) NOT NULL AUTO_INCREMENT,
  `id_tramite` int(11) NOT NULL,
  `id_requisito` int(11) DEFAULT NULL,
  `nombre_archivo` varchar(200) NOT NULL,
  `ruta_archivo` varchar(500) NOT NULL,
  `tipo_mime` varchar(50) DEFAULT NULL,
  `tamanio_bytes` int(11) DEFAULT NULL,
  `fecha_carga` datetime DEFAULT NULL,
  `validado` tinyint(1) DEFAULT 0,
  `obs_validacion` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_documento`),
  KEY `id_tramite` (`id_tramite`),
  KEY `id_requisito` (`id_requisito`),
  CONSTRAINT `documento_adjunto_ibfk_1` FOREIGN KEY (`id_tramite`) REFERENCES `tramite` (`id_tramite`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `documento_adjunto_ibfk_2` FOREIGN KEY (`id_requisito`) REFERENCES `requisito` (`id_requisito`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `documento_adjunto` WRITE;
/*!40000 ALTER TABLE `documento_adjunto` DISABLE KEYS */;
/*!40000 ALTER TABLE `documento_adjunto` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `historial_estado`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `historial_estado` (
  `id_historial` int(11) NOT NULL AUTO_INCREMENT,
  `id_tramite` int(11) NOT NULL,
  `id_usuario_admin` int(11) DEFAULT NULL,
  `estado_anterior` varchar(30) DEFAULT NULL,
  `estado_nuevo` varchar(30) NOT NULL,
  `comentario` text DEFAULT NULL,
  `id_dep_destino` int(11) DEFAULT NULL,
  `fecha_cambio` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_historial`),
  KEY `id_tramite` (`id_tramite`),
  KEY `id_usuario_admin` (`id_usuario_admin`),
  KEY `id_dep_destino` (`id_dep_destino`),
  CONSTRAINT `historial_estado_ibfk_1` FOREIGN KEY (`id_tramite`) REFERENCES `tramite` (`id_tramite`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `historial_estado_ibfk_2` FOREIGN KEY (`id_usuario_admin`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `historial_estado_ibfk_3` FOREIGN KEY (`id_dep_destino`) REFERENCES `dependencia` (`id_dependencia`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `historial_estado` WRITE;
/*!40000 ALTER TABLE `historial_estado` DISABLE KEYS */;
/*!40000 ALTER TABLE `historial_estado` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `notificacion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `notificacion` (
  `id_notificacion` int(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` int(11) DEFAULT NULL,
  `id_tramite` int(11) DEFAULT NULL,
  `asunto` varchar(200) DEFAULT NULL,
  `mensaje` text DEFAULT NULL,
  `canal` enum('email','sistema') DEFAULT 'email',
  `leida` tinyint(1) DEFAULT 0,
  `enviada` tinyint(1) DEFAULT 0,
  `fecha_envio` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_notificacion`),
  KEY `id_usuario` (`id_usuario`),
  KEY `id_tramite` (`id_tramite`),
  CONSTRAINT `notificacion_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `notificacion_ibfk_2` FOREIGN KEY (`id_tramite`) REFERENCES `tramite` (`id_tramite`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `notificacion` WRITE;
/*!40000 ALTER TABLE `notificacion` DISABLE KEYS */;
/*!40000 ALTER TABLE `notificacion` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `pago`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `pago` (
  `id_pago` int(11) NOT NULL AUTO_INCREMENT,
  `id_tramite` int(11) NOT NULL,
  `clave_pago` varchar(20) NOT NULL,
  `monto` decimal(8,2) DEFAULT 0.00,
  `fecha_pago` datetime DEFAULT NULL,
  `estado_pago` enum('pendiente','verificado','invalido') DEFAULT 'pendiente',
  `voucher_ruta` varchar(500) DEFAULT NULL,
  `verificado_por` int(11) DEFAULT NULL,
  `fecha_verificacion` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_pago`),
  KEY `id_tramite` (`id_tramite`),
  KEY `verificado_por` (`verificado_por`),
  CONSTRAINT `pago_ibfk_1` FOREIGN KEY (`id_tramite`) REFERENCES `tramite` (`id_tramite`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `pago_ibfk_2` FOREIGN KEY (`verificado_por`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `pago` WRITE;
/*!40000 ALTER TABLE `pago` DISABLE KEYS */;
/*!40000 ALTER TABLE `pago` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `procedimiento_tupa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `procedimiento_tupa` (
  `id_procedimiento` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(20) NOT NULL,
  `nombre` varchar(200) NOT NULL,
  `seccion` enum('Grados y Titulos','Certificados','Documentos Varios','Tramites Administrativos','Publico en General') NOT NULL,
  `rol_solicitante` enum('estudiante','docente','publico','todos') DEFAULT 'todos',
  `costo` decimal(8,2) DEFAULT 0.00,
  `plazo_dias` int(11) DEFAULT 5,
  `silencio_admin` enum('positivo','negativo') DEFAULT 'positivo',
  `vigente` tinyint(1) DEFAULT 1,
  `resolucion_ref` varchar(100) DEFAULT 'RR N° CU-520-2024-UNSAAC',
  `id_dep_destino` int(11) DEFAULT NULL,
  `descripcion` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_procedimiento`),
  UNIQUE KEY `codigo` (`codigo`),
  KEY `id_dep_destino` (`id_dep_destino`),
  CONSTRAINT `procedimiento_tupa_ibfk_1` FOREIGN KEY (`id_dep_destino`) REFERENCES `dependencia` (`id_dependencia`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `procedimiento_tupa` WRITE;
/*!40000 ALTER TABLE `procedimiento_tupa` DISABLE KEYS */;
INSERT INTO `procedimiento_tupa` VALUES
(1,'EST-01','Expedición de Grado de Bachiller','Grados y Titulos','estudiante',150.00,30,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(2,'EST-02','Expedición de Título Profesional','Grados y Titulos','estudiante',250.00,30,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(3,'EST-03','Duplicado de Diploma de Bachiller','Grados y Titulos','estudiante',120.00,20,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(4,'EST-04','Certificado de Estudios Semestral','Certificados','estudiante',25.00,5,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(5,'EST-05','Certificado de Estudios Anual','Certificados','estudiante',35.00,5,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(6,'EST-06','Constancia de Matrícula','Certificados','estudiante',15.00,3,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(7,'EST-07','Constancia de Egresado','Documentos Varios','estudiante',20.00,3,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(8,'EST-08','Duplicado de Carné Universitario','Documentos Varios','estudiante',15.00,5,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(9,'EST-09','Rectificación de Datos Personales','Documentos Varios','estudiante',20.00,10,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(10,'DOC-01','Constancia de Servicios Docentes','Tramites Administrativos','docente',30.00,5,'positivo',1,'RR N° CU-520-2024-UNSAAC',4,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(11,'DOC-02','Licencia sin Goce de Haber','Tramites Administrativos','docente',0.00,15,'positivo',1,'RR N° CU-520-2024-UNSAAC',4,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(12,'DOC-03','Reconocimiento de Tiempo de Servicios','Tramites Administrativos','docente',50.00,20,'positivo',1,'RR N° CU-520-2024-UNSAAC',4,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(13,'DOC-04','Certificado de Haber Percibido Haberes','Tramites Administrativos','docente',25.00,5,'positivo',1,'RR N° CU-520-2024-UNSAAC',3,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(14,'DOC-05','Cambio de Categoría Docente','Tramites Administrativos','docente',0.00,30,'positivo',1,'RR N° CU-520-2024-UNSAAC',2,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(15,'DOC-06','Licencia por Estudios de Postgrado','Tramites Administrativos','docente',0.00,30,'positivo',1,'RR N° CU-520-2024-UNSAAC',2,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(16,'PUB-01','Admisión de Víctimas de Terrorismo','Publico en General','publico',0.00,30,'positivo',1,'RR N° CU-520-2024-UNSAAC',2,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(17,'PUB-02','Solicitud de Información Pública','Publico en General','publico',0.00,7,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(18,'PUB-03','Solicitud de Convenio Institucional','Publico en General','publico',0.00,30,'positivo',1,'RR N° CU-520-2024-UNSAAC',2,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(19,'PUB-04','Certificación de Documentos UNSAAC','Publico en General','publico',10.00,2,'positivo',1,'RR N° CU-520-2024-UNSAAC',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(20,'PUB-05','Inscripción a Cursos de Extensión','Publico en General','publico',0.00,3,'positivo',1,'RR N° CU-520-2024-UNSAAC',2,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19');
/*!40000 ALTER TABLE `procedimiento_tupa` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `requisito`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `requisito` (
  `id_requisito` int(11) NOT NULL AUTO_INCREMENT,
  `id_procedimiento` int(11) NOT NULL,
  `descripcion` varchar(300) NOT NULL,
  `tipo` enum('documento','pago','declaracion') DEFAULT 'documento',
  `formato_aceptado` varchar(50) DEFAULT 'PDF',
  `obligatorio` tinyint(1) DEFAULT 1,
  `orden` smallint(6) DEFAULT 1,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_requisito`),
  KEY `id_procedimiento` (`id_procedimiento`),
  CONSTRAINT `requisito_ibfk_1` FOREIGN KEY (`id_procedimiento`) REFERENCES `procedimiento_tupa` (`id_procedimiento`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=72 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `requisito` WRITE;
/*!40000 ALTER TABLE `requisito` DISABLE KEYS */;
INSERT INTO `requisito` VALUES
(1,1,'Solicitud dirigida al Decano','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(2,1,'Constancia de egresado','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(3,1,'Voucher de pago','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(4,1,'Foto a color 4x4 (2 unidades)','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(5,1,'Copia DNI','documento','PDF',1,5,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(6,2,'Solicitud dirigida al Decano','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(7,2,'Copia del Grado de Bachiller','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(8,2,'Voucher de pago','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(9,2,'Foto a color 4x4 (2 unidades)','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(10,2,'Copia DNI','documento','PDF',1,5,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(11,3,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(12,3,'Denuncia policial (pérdida) o diploma deteriorado','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(13,3,'Voucher de pago','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(14,3,'Foto a color 4x4','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(15,4,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(16,4,'Voucher de pago','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(17,4,'Copia DNI','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(18,5,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(19,5,'Voucher de pago','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(20,5,'Copia DNI','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(21,6,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(22,6,'Voucher de pago','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(23,6,'Copia DNI','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(24,7,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(25,7,'Voucher de pago','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(26,7,'Copia DNI','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(27,8,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(28,8,'Denuncia policial o carné deteriorado','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(29,8,'Voucher de pago','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(30,8,'Foto a color 4x4','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(31,9,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(32,9,'Copia DNI','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(33,9,'Partida de nacimiento actualizada','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(34,9,'Voucher de pago','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(35,10,'Solicitud dirigida a UTH','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(36,10,'Voucher de pago','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(37,10,'Copia DNI','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(38,11,'Solicitud dirigida a UTH','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(39,11,'Sustento del motivo de licencia','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(40,11,'Visto bueno del Decanato','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(41,11,'Copia DNI','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(42,12,'Solicitud dirigida a UTH','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(43,12,'Certificados de trabajo previos','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(44,12,'Voucher de pago','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(45,12,'Copia DNI','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(46,13,'Solicitud dirigida a DIGA','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(47,13,'Voucher de pago','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(48,13,'Copia DNI','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(49,14,'Solicitud dirigida a VRAC','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(50,14,'Expediente de méritos','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(51,14,'Resolución de nombramiento','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(52,14,'Copia DNI','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(53,15,'Solicitud dirigida a VRAC','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(54,15,'Constancia de admisión al postgrado','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(55,15,'Visto bueno del Decanato','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(56,16,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(57,16,'Resolución de reconocimiento CVR','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(58,16,'Copia DNI','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(59,17,'Solicitud simple (Ley N° 27806)','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(60,17,'Copia DNI','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(61,17,'Descripción precisa de la información solicitada','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(62,18,'Carta de presentación institucional','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(63,18,'Propuesta de convenio','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(64,18,'Datos del representante legal','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(65,18,'Copia DNI/RUC','documento','PDF',1,4,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(66,19,'Solicitud simple','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(67,19,'Documentos originales a certificar','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(68,19,'Voucher de pago','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(69,20,'Ficha de inscripción','documento','PDF',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(70,20,'Copia DNI','documento','PDF',1,2,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(71,20,'Voucher de pago (según curso)','documento','PDF',1,3,'2026-08-03 20:04:19','2026-08-03 20:04:19');
/*!40000 ALTER TABLE `requisito` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `tramite`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `tramite` (
  `id_tramite` int(11) NOT NULL AUTO_INCREMENT,
  `codigo_seguimiento` varchar(20) NOT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `id_procedimiento` int(11) NOT NULL,
  `interesado_nombres` varchar(200) NOT NULL,
  `interesado_dni` varchar(8) NOT NULL,
  `interesado_email` varchar(150) NOT NULL,
  `interesado_telefono` varchar(15) DEFAULT NULL,
  `tipo_solicitante` enum('estudiante','docente','publico') DEFAULT 'publico',
  `asunto` varchar(300) DEFAULT NULL,
  `obs_solicitante` text DEFAULT NULL,
  `estado` enum('registrado','en_revision','observado','aprobado','completado','archivado') DEFAULT 'registrado',
  `fecha_registro` datetime DEFAULT NULL,
  `fecha_limite` date DEFAULT NULL,
  `declaracion_jurada` tinyint(1) DEFAULT 0,
  `id_dep_actual` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_tramite`),
  UNIQUE KEY `codigo_seguimiento` (`codigo_seguimiento`),
  KEY `id_usuario` (`id_usuario`),
  KEY `id_procedimiento` (`id_procedimiento`),
  KEY `id_dep_actual` (`id_dep_actual`),
  CONSTRAINT `tramite_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `tramite_ibfk_2` FOREIGN KEY (`id_procedimiento`) REFERENCES `procedimiento_tupa` (`id_procedimiento`) ON DELETE NO ACTION ON UPDATE CASCADE,
  CONSTRAINT `tramite_ibfk_3` FOREIGN KEY (`id_dep_actual`) REFERENCES `dependencia` (`id_dependencia`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `tramite` WRITE;
/*!40000 ALTER TABLE `tramite` DISABLE KEYS */;
/*!40000 ALTER TABLE `tramite` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuario` (
  `id_usuario` int(11) NOT NULL AUTO_INCREMENT,
  `nombres` varchar(100) NOT NULL,
  `apellidos` varchar(100) NOT NULL,
  `dni` varchar(8) DEFAULT NULL,
  `email` varchar(150) NOT NULL,
  `telefono` varchar(15) DEFAULT NULL,
  `codigo_univ` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('estudiante','docente','admin','superadmin','publico') DEFAULT 'estudiante',
  `sede` enum('Cusco','Sicuani','Canas','Espinar','Puerto Maldonado','Santo Tomas','Andahuaylas') DEFAULT 'Cusco',
  `activo` tinyint(1) DEFAULT 1,
  `id_dependencia` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `dni` (`dni`),
  KEY `id_dependencia` (`id_dependencia`),
  CONSTRAINT `usuario_ibfk_1` FOREIGN KEY (`id_dependencia`) REFERENCES `dependencia` (`id_dependencia`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `usuario` WRITE;
/*!40000 ALTER TABLE `usuario` DISABLE KEYS */;
INSERT INTO `usuario` VALUES
(1,'Ana','García Quispe','47382910','a.garcia@unsaac.edu.pe','999999999','182930','$2a$10$pzDZ1g7p.j.kMtiufSmdxOHk5sYeiHb6/.bWqPwVKKx07IS7PtCWq','estudiante','Cusco',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(2,'Luis','Monzón Condori','23456789','l.monzon@unsaac.edu.pe','999888777',NULL,'$2a$10$pzDZ1g7p.j.kMtiufSmdxOHk5sYeiHb6/.bWqPwVKKx07IS7PtCWq','docente','Cusco',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(3,'Admin','Secretaría General','10000001','admin.sg@unsaac.edu.pe','999000000',NULL,'$2a$10$pzDZ1g7p.j.kMtiufSmdxOHk5sYeiHb6/.bWqPwVKKx07IS7PtCWq','admin','Cusco',1,1,'2026-08-03 20:04:19','2026-08-03 20:04:19'),
(4,'Super','Administrador','10000000','superadmin@unsaac.edu.pe','999000001',NULL,'$2a$10$pzDZ1g7p.j.kMtiufSmdxOHk5sYeiHb6/.bWqPwVKKx07IS7PtCWq','superadmin','Cusco',1,NULL,'2026-08-03 20:04:19','2026-08-03 20:04:19');
/*!40000 ALTER TABLE `usuario` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;


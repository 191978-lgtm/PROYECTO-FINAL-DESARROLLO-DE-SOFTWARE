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
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;


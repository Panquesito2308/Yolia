const pool = require("../config/db");
const transporter = require("../config/mailer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
require("dotenv").config();

const formatearUsuario = (usuario) => ({
  id_usuario: usuario.id_usuario,
  nombre: usuario.nombre,
  email: usuario.email,
  telefono: usuario.telefono,
  avatar: usuario.avatar,
  rol: usuario.rol,
  es_premium: usuario.es_premium,
  fecha_inicio_premium: usuario.fecha_inicio_premium,
  fecha_fin_premium: usuario.fecha_fin_premium,
});

const registrarUsuario = async (req, res) => {
  try {
    const { nombre, email, telefono, password } = req.body;

    if (!nombre || !password || (!email && !telefono)) {
      return res.status(400).json({
        mensaje: "Nombre, contraseña y al menos correo o teléfono son obligatorios",
      });
    }

    if (email) {
      const [correoExistente] = await pool.query(
        "SELECT id_usuario FROM usuarios WHERE email = ?",
        [email]
      );

      if (correoExistente.length > 0) {
        return res.status(409).json({
          mensaje: "Ya existe un usuario con ese correo",
        });
      }
    }

    if (telefono) {
      const [telefonoExistente] = await pool.query(
        "SELECT id_usuario FROM usuarios WHERE telefono = ?",
        [telefono]
      );

      if (telefonoExistente.length > 0) {
        return res.status(409).json({
          mensaje: "Ya existe un usuario con ese número de teléfono",
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [resultado] = await pool.query(
      `
      INSERT INTO usuarios (nombre, email, telefono, password, rol, es_premium)
      VALUES (?, ?, ?, ?, 'usuario', 0)
      `,
      [nombre, email || null, telefono || null, passwordHash]
    );

    res.status(201).json({
      mensaje: "Usuario registrado correctamente",
      id_usuario: resultado.insertId,
    });
  } catch (error) {
    console.error("Error al registrar usuario:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

const loginUsuario = async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({
        mensaje: "Correo o teléfono y contraseña son obligatorios",
      });
    }

    const [rows] = await pool.query(
      `
      SELECT 
        id_usuario,
        nombre,
        email,
        telefono,
        password,
        avatar,
        rol,
        es_premium,
        fecha_inicio_premium,
        fecha_fin_premium
      FROM usuarios
      WHERE email = ? OR telefono = ?
      LIMIT 1
      `,
      [login, login]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        mensaje: "Credenciales inválidas",
      });
    }

    const usuario = rows[0];

    const passwordValida = await bcrypt.compare(password, usuario.password);

    if (!passwordValida) {
      return res.status(401).json({
        mensaje: "Credenciales inválidas",
      });
    }

    const token = jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        email: usuario.email,
        telefono: usuario.telefono,
        rol: usuario.rol,
        es_premium: usuario.es_premium,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      mensaje: "Login correcto",
      token,
      usuario: formatearUsuario(usuario),
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

const obtenerPerfil = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        id_usuario,
        nombre,
        email,
        telefono,
        avatar,
        rol,
        es_premium,
        fecha_inicio_premium,
        fecha_fin_premium
      FROM usuarios
      WHERE id_usuario = ?
      LIMIT 1
      `,
      [req.usuario.id_usuario]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    res.json(formatearUsuario(rows[0]));
  } catch (error) {
    console.error("Error al obtener perfil:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

const actualizarPerfil = async (req, res) => {
  try {
    const id_usuario = req.usuario.id_usuario;
    const { nombre, email, telefono } = req.body;

    if (!nombre || !email) {
      return res.status(400).json({
        mensaje: "Nombre y correo son obligatorios",
      });
    }

    const [correoExistente] = await pool.query(
      `
      SELECT id_usuario
      FROM usuarios
      WHERE email = ? AND id_usuario != ?
      `,
      [email, id_usuario]
    );

    if (correoExistente.length > 0) {
      return res.status(409).json({
        mensaje: "Ese correo ya está en uso",
      });
    }

    if (telefono) {
      const [telefonoExistente] = await pool.query(
        `
        SELECT id_usuario
        FROM usuarios
        WHERE telefono = ? AND id_usuario != ?
        `,
        [telefono, id_usuario]
      );

      if (telefonoExistente.length > 0) {
        return res.status(409).json({
          mensaje: "Ese teléfono ya está en uso",
        });
      }
    }

    await pool.query(
      `
      UPDATE usuarios
      SET nombre = ?, email = ?, telefono = ?
      WHERE id_usuario = ?
      `,
      [nombre, email, telefono || null, id_usuario]
    );

    const [rows] = await pool.query(
      `
      SELECT 
        id_usuario,
        nombre,
        email,
        telefono,
        avatar,
        rol,
        es_premium,
        fecha_inicio_premium,
        fecha_fin_premium
      FROM usuarios
      WHERE id_usuario = ?
      LIMIT 1
      `,
      [id_usuario]
    );

    res.json({
      mensaje: "Perfil actualizado correctamente",
      usuario: formatearUsuario(rows[0]),
    });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

const cambiarPassword = async (req, res) => {
  try {
    const id_usuario = req.usuario.id_usuario;
    const { passwordActual, passwordNuevo } = req.body;

    if (!passwordActual || !passwordNuevo) {
      return res.status(400).json({
        mensaje: "La contraseña actual y la nueva son obligatorias",
      });
    }

    if (passwordNuevo.length < 6) {
      return res.status(400).json({
        mensaje: "La nueva contraseña debe tener al menos 6 caracteres",
      });
    }

    const [rows] = await pool.query(
      `
      SELECT password
      FROM usuarios
      WHERE id_usuario = ?
      LIMIT 1
      `,
      [id_usuario]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    const passwordValida = await bcrypt.compare(
      passwordActual,
      rows[0].password
    );

    if (!passwordValida) {
      return res.status(401).json({
        mensaje: "La contraseña actual no es correcta",
      });
    }

    const passwordHash = await bcrypt.hash(passwordNuevo, 10);

    await pool.query(
      `
      UPDATE usuarios
      SET password = ?
      WHERE id_usuario = ?
      `,
      [passwordHash, id_usuario]
    );

    res.json({
      mensaje: "Contraseña actualizada correctamente",
    });
  } catch (error) {
    console.error("Error al cambiar contraseña:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

const subirAvatar = async (req, res) => {
  try {
    const id_usuario = req.usuario.id_usuario;

    if (!req.file) {
      return res.status(400).json({
        mensaje: "Debes seleccionar una imagen",
      });
    }

    const avatar = req.file.filename;

    await pool.query(
      `
      UPDATE usuarios
      SET avatar = ?
      WHERE id_usuario = ?
      `,
      [avatar, id_usuario]
    );

    const [rows] = await pool.query(
      `
      SELECT 
        id_usuario,
        nombre,
        email,
        telefono,
        avatar,
        rol,
        es_premium,
        fecha_inicio_premium,
        fecha_fin_premium
      FROM usuarios
      WHERE id_usuario = ?
      LIMIT 1
      `,
      [id_usuario]
    );

    res.json({
      mensaje: "Avatar actualizado correctamente",
      usuario: formatearUsuario(rows[0]),
    });
  } catch (error) {
    console.error("Error al subir avatar:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        mensaje: "El correo es obligatorio",
      });
    }

    const [rows] = await pool.query(
      `
      SELECT id_usuario, nombre, email
      FROM usuarios
      WHERE email = ?
      LIMIT 1
      `,
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        mensaje: "No existe una cuenta con ese correo",
      });
    }

    const usuario = rows[0];

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      `
      INSERT INTO password_resets (id_usuario, token, expires_at)
      VALUES (?, ?, ?)
      `,
      [usuario.id_usuario, token, expiresAt]
    );

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    await transporter.sendMail({
      from: `"HerbaIA" <${process.env.EMAIL_USER}>`,
      to: usuario.email,
      subject: "Restablece tu contraseña - HerbaIA",
      html: `
        <div style="font-family: Montserrat, sans-serif; color: #214c37;">
          <h2>Restablecer contraseña</h2>
          <p>Hola ${usuario.nombre}, recibimos una solicitud para cambiar tu contraseña.</p>
          <p>Haz clic en el siguiente enlace:</p>
          <p>
            <a href="${resetLink}" style="background:#2f6f4f;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;">
              Restablecer contraseña
            </a>
          </p>
          <p>O copia este enlace:</p>
          <p>${resetLink}</p>
          <p>Este enlace expirará en 15 minutos.</p>
          <p>Si no solicitaste esto, ignora este correo.</p>
        </div>
      `,
    });

    res.json({
      mensaje:
        "Te enviamos un enlace para restablecer tu contraseña al correo registrado.",
    });
  } catch (error) {
    console.error("Error en forgotPassword:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        mensaje: "Token y nueva contraseña son obligatorios",
      });
    }

    const [rows] = await pool.query(
      `
      SELECT id_reset, id_usuario, expires_at, used
      FROM password_resets
      WHERE token = ?
      LIMIT 1
      `,
      [token]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        mensaje: "Token inválido",
      });
    }

    const reset = rows[0];

    if (reset.used === 1) {
      return res.status(400).json({
        mensaje: "Este enlace ya fue utilizado",
      });
    }

    if (new Date(reset.expires_at) < new Date()) {
      return res.status(400).json({
        mensaje: "El enlace ya expiró",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      `
      UPDATE usuarios
      SET password = ?
      WHERE id_usuario = ?
      `,
      [passwordHash, reset.id_usuario]
    );

    await pool.query(
      `
      UPDATE password_resets
      SET used = 1
      WHERE id_reset = ?
      `,
      [reset.id_reset]
    );

    res.json({
      mensaje: "Contraseña actualizada correctamente",
    });
  } catch (error) {
    console.error("Error en resetPassword:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

module.exports = {
  registrarUsuario,
  loginUsuario,
  obtenerPerfil,
  actualizarPerfil,
  cambiarPassword,
  subirAvatar,
  forgotPassword,
  resetPassword,
};
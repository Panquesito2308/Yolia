const pool = require("../config/db");
const resend = require("../config/resend"); 



const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");



const {
  OAuth2Client,
} = require("google-auth-library");



require("dotenv").config();
const googleClient =
  new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID

  );



/* =====================================================
   FUNCIONES AUXILIARES
===================================================== */



/**
 * Limpia un valor de texto.
 */

const limpiarTexto = (valor) => {

  if (typeof valor !== "string") {
    return "";
  }

  return valor.trim();
};



/**
 * Normaliza una dirección de correo.
 */

/**
 * Valida el nombre con las mismas reglas que la aplicación móvil.
 * Devuelve un mensaje si es inválido, o null si es válido.
 */
const validarNombre = (nombre) => {
  if (!nombre) return "El nombre es obligatorio";
  if (nombre.length < 3 || nombre.length > 120) {
    return "El nombre debe tener entre 3 y 120 caracteres";
  }
  if (!/^[\p{L}\p{M}\s.'-]+$/u.test(nombre)) {
    return "El nombre solo puede contener letras, espacios, puntos, apóstrofes y guiones";
  }
  return null;
};

const normalizarEmail = (valor) => {

  return limpiarTexto(valor).toLowerCase();

};



/**

 * Genera el token JWT utilizado por Yolia.

 */

const generarToken = (usuario) => {

  return jwt.sign(

    {

      id_usuario:
        usuario.id_usuario,
      email:
        usuario.email,
      telefono:
        usuario.telefono,
      rol:
        usuario.rol,
      es_premium:
        usuario.es_premium,

    },

    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }

  );
};



/**
 * Devuelve únicamente los datos públicos
 * del usuario.
 */

const formatearUsuario = (usuario) => {

  return {
    id_usuario:
      usuario.id_usuario,
    nombre:
      usuario.nombre,
    email:
     usuario.email,
    telefono:
      usuario.telefono,
    avatar:
      usuario.avatar,
    rol:
      usuario.rol,
    estado:
      usuario.estado || "activo",
    es_premium:
      usuario.es_premium,
    fecha_inicio_premium:
      usuario.fecha_inicio_premium,
    fecha_fin_premium:
      usuario.fecha_fin_premium,
   proveedor_auth:
      usuario.proveedor_auth ||
      "local",
  };

};



/**
 * Comprueba que la cuenta no esté bloqueada.
 */

const verificarEstadoCuenta = (
  usuario,
  res
) => {
  if (
    usuario.estado ===
    "bloqueado"
  ) {

    res.status(403).json({
      mensaje:
        "Tu cuenta se encuentra bloqueada. Comunícate con el administrador.",
    });

   return false;
  }

 return true;
};



/* =====================================================
   REGISTRO
===================================================== */



/**
 * Registro tradicional con correo/teléfono
 * y contraseña.
 */

const registrarUsuario = async (
  req,
  res
) => {
  try {
    const nombre =
      limpiarTexto(
        req.body?.nombre

      );



    const email =

      normalizarEmail(

        req.body?.email

      );



    const telefono =

      limpiarTexto(

        req.body?.telefono

      );



    const password =

      typeof req.body?.password ===

      "string"

        ? req.body.password

        : "";



    if (

      !nombre ||

      !password ||

      (!email && !telefono)

    ) {

      return res

        .status(400)

        .json({

          mensaje:

            "Nombre, contraseña y al menos email o teléfono son obligatorios",

        });

    }



    const errorNombre = validarNombre(nombre);
    if (errorNombre) {
      return res.status(400).json({ mensaje: errorNombre });
    }



    if (password.length < 6) {

      return res

        .status(400)

        .json({

          mensaje:

            "La contraseña debe tener al menos 6 caracteres",

        });

    }



    if (

      email &&

      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(

        email

      )

    ) {

      return res

        .status(400)

        .json({

          mensaje:

            "El correo electrónico no es válido",

        });

    }



    if (

      telefono &&

      !/^[0-9+\-\s()]{7,20}$/.test(

        telefono

      )

    ) {

      return res

        .status(400)

        .json({

          mensaje:

            "El número de teléfono no es válido",

        });

    }



    if (email) {

      const [emailExistente] =

        await pool.query(

          `

          SELECT

            id_usuario

          FROM usuarios

          WHERE email = ?

          LIMIT 1

          `,

          [email]

        );



      if (

        emailExistente.length > 0

      ) {

        return res

          .status(409)

          .json({

            mensaje:

              "Ya existe un usuario con ese correo",

          });

      }

    }



    if (telefono) {

      const [telefonoExistente] =

        await pool.query(

          `

          SELECT

            id_usuario

          FROM usuarios

          WHERE telefono = ?

          LIMIT 1

          `,

          [telefono]

        );



      if (

        telefonoExistente.length >

        0

      ) {

        return res

          .status(409)

          .json({

            mensaje:

              "Ya existe un usuario con ese número de teléfono",

          });

      }

    }



    const passwordHash =

      await bcrypt.hash(

        password,

        10

      );



    const [resultado] =

      await pool.query(

        `

        INSERT INTO usuarios (

          nombre,

          email,

          telefono,

          password,

          rol,

          estado,

          es_premium,

          proveedor_auth

        )

        VALUES (

          ?,

          ?,

          ?,

          ?,

          'usuario',

          'activo',

          0,

          'local'

        )

        `,

        [

          nombre,

          email || null,

          telefono || null,

          passwordHash,

        ]

      );



    return res

      .status(201)

      .json({

        mensaje:

          "Usuario registrado correctamente",



        id_usuario:

          resultado.insertId,

      });

  } catch (error) {

    console.error(

      "Error al registrar usuario:",

      error

    );



    if (

      error.code ===

      "ER_DUP_ENTRY"

    ) {

      return res

        .status(409)

        .json({

          mensaje:

            "El correo o teléfono ya se encuentra registrado",

        });

    }



    return res

      .status(500)

      .json({

        mensaje:

          "Error interno del servidor",

      });

  }

};



/* =====================================================

   LOGIN TRADICIONAL

===================================================== */



/**

 * Inicio de sesión mediante correo o teléfono.

 */

const loginUsuario = async (

  req,

  res

) => {

  try {

    const login =

      limpiarTexto(

        req.body?.login

      );



    const password =

      typeof req.body?.password ===

      "string"

        ? req.body.password

        : "";



    if (!login || !password) {

      return res

        .status(400)

        .json({

          mensaje:

            "Correo o teléfono y contraseña son obligatorios",

        });

    }



    const loginNormalizado =

      login.includes("@")

        ? login.toLowerCase()

        : login;



    const [rows] =

      await pool.query(

        `

        SELECT

          id_usuario,

          nombre,

          email,

          telefono,

          password,

          avatar,

          rol,

          estado,

          es_premium,

          fecha_inicio_premium,

          fecha_fin_premium,

          google_id,

          proveedor_auth

        FROM usuarios

        WHERE

          email = ?

          OR telefono = ?

        LIMIT 1

        `,

        [

          loginNormalizado,

          loginNormalizado,

        ]

      );



    if (rows.length === 0) {

      return res

        .status(401)

        .json({

          mensaje:

            "Credenciales inválidas",

        });

    }



    const usuario = rows[0];



    if (

      !verificarEstadoCuenta(

        usuario,

        res

      )

    ) {

      return;

    }



    if (!usuario.password) {

      return res

        .status(400)

        .json({

          mensaje:

            "Esta cuenta fue registrada con Google. Utiliza el botón «Continuar con Google».",

        });

    }



    const passwordValida =

      await bcrypt.compare(

        password,

        usuario.password

      );



    if (!passwordValida) {

      return res

        .status(401)

        .json({

          mensaje:

            "Credenciales inválidas",

        });

    }



    const token =

      generarToken(usuario);



    return res

      .status(200)

      .json({

        mensaje:

          "Inicio de sesión correcto",



        token,



        usuario:

          formatearUsuario(

            usuario

          ),

      });

  } catch (error) {

    console.error(

      "Error al iniciar sesión:",

      error

    );



    return res

      .status(500)

      .json({

        mensaje:

          "Error interno del servidor",

      });

  }

};



/* =====================================================

   LOGIN CON GOOGLE

===================================================== */



/**

 * Registro o inicio de sesión con Google.

 */

const loginGoogle = async (

  req,

  res

) => {

  try {

    const credential =

      limpiarTexto(

        req.body?.credential

      );



    if (!credential) {

      return res

        .status(400)

        .json({

          mensaje:

            "No se recibió la credencial de Google",

        });

    }



    if (

      !process.env.GOOGLE_CLIENT_ID

    ) {

      console.error(

        "GOOGLE_CLIENT_ID no está definido en el archivo .env"

      );



      return res

        .status(500)

        .json({

          mensaje:

            "El inicio de sesión con Google no está configurado",

        });

    }



    const ticket =

      await googleClient.verifyIdToken({

        idToken:

          credential,



        audience:

          process.env

            .GOOGLE_CLIENT_ID,

      });



    const payload =

      ticket.getPayload();



    if (!payload) {

      return res

        .status(401)

        .json({

          mensaje:

            "La credencial de Google no es válida",

        });

    }



    const googleId =

      payload.sub;



    const email =

      normalizarEmail(

        payload.email

      );



    const nombre =

      limpiarTexto(

        payload.name

      ) ||

      "Usuario de Google";



    const avatar =

      payload.picture || null;



    const emailVerificado =

      payload.email_verified;



    if (

      !googleId ||

      !email ||

      !emailVerificado

    ) {

      return res

        .status(401)

        .json({

          mensaje:

            "Google no proporcionó una cuenta válida y verificada",

        });

    }



    /*

     * Primero buscamos mediante google_id.

     */

    const [usuariosGoogle] =

      await pool.query(

        `

        SELECT

          id_usuario,

          nombre,

          email,

          telefono,

          password,

          avatar,

          rol,

          estado,

          es_premium,

          fecha_inicio_premium,

          fecha_fin_premium,

          google_id,

          proveedor_auth

        FROM usuarios

        WHERE google_id = ?

        LIMIT 1

        `,

        [googleId]

      );



    let usuario =

      usuariosGoogle[0];



    /*

     * Si no existe por Google ID,

     * buscamos por email.

     */

    if (!usuario) {

      const [usuariosEmail] =

        await pool.query(

          `

          SELECT

            id_usuario,

            nombre,

            email,

            telefono,

            password,

            avatar,

            rol,

            estado,

            es_premium,

            fecha_inicio_premium,

            fecha_fin_premium,

            google_id,

            proveedor_auth

          FROM usuarios

          WHERE email = ?

          LIMIT 1

          `,

          [email]

        );



      usuario =

        usuariosEmail[0];



      /*

       * Si el email ya existe,

       * vinculamos Google.

       */

      if (usuario) {

        if (

          usuario.google_id &&

          usuario.google_id !==

            googleId

        ) {

          return res

            .status(409)

            .json({

              mensaje:

                "Este correo ya está vinculado con otra cuenta de Google",

            });

        }



        await pool.query(

          `

          UPDATE usuarios

          SET

            google_id = ?,

            proveedor_auth = 'google',

            avatar =

              COALESCE(

                avatar,

                ?

              ),

            updated_at = NOW()

          WHERE id_usuario = ?

          `,

          [

            googleId,

            avatar,

            usuario.id_usuario,

          ]

        );

      } else {

        /*

         * Si no existe, creamos

         * la cuenta automáticamente.

         */

        const [resultado] =

          await pool.query(

            `

            INSERT INTO usuarios (

              nombre,

              email,

              telefono,

              password,

              avatar,

              rol,

              estado,

              es_premium,

              google_id,

              proveedor_auth

            )

            VALUES (

              ?,

              ?,

              NULL,

              NULL,

              ?,

              'usuario',

              'activo',

              0,

              ?,

              'google'

            )

            `,

            [

              nombre,

              email,

              avatar,

              googleId,

            ]

          );



        usuario = {

          id_usuario:

            resultado.insertId,

        };

      }

    }



    /*

     * Recuperamos el usuario actualizado.

     */

    const [usuarioActualizado] =

      await pool.query(

        `

        SELECT

          id_usuario,

          nombre,

          email,

          telefono,

          avatar,

          rol,

          estado,

          es_premium,

          fecha_inicio_premium,

          fecha_fin_premium,

          google_id,

          proveedor_auth

        FROM usuarios

        WHERE id_usuario = ?

        LIMIT 1

        `,

        [

          usuario.id_usuario,

        ]

      );



    if (

      usuarioActualizado.length ===

      0

    ) {

      return res

        .status(500)

        .json({

          mensaje:

            "No se pudo recuperar la información del usuario",

        });

    }



    usuario =

      usuarioActualizado[0];



    if (

      !verificarEstadoCuenta(

        usuario,

        res

      )

    ) {

      return;

    }



    const token =

      generarToken(usuario);



    return res

      .status(200)

      .json({

        mensaje:

          "Inicio de sesión con Google correcto",



        token,



        usuario:

          formatearUsuario(

            usuario

          ),

      });

  } catch (error) {

    console.error(

      "Error al iniciar sesión con Google:",

      error

    );



    const mensajeError =

      error?.message || "";



    if (

      mensajeError.includes(

        "Wrong recipient"

      ) ||

      mensajeError.includes(

        "Invalid token"

      ) ||

      mensajeError.includes(

        "Token used too late"

      ) ||

      mensajeError.includes(

        "No pem found"

      ) ||

      mensajeError.includes(

        "Token used too early"

      )

    ) {

      return res

        .status(401)

        .json({

          mensaje:

            "La credencial de Google es inválida o expiró",

        });

    }



    return res

      .status(500)

      .json({

        mensaje:

          "No se pudo iniciar sesión con Google",

      });

  }

};



/* =====================================================

   OBTENER PERFIL

===================================================== */



/**

 * Obtiene el perfil del usuario autenticado.

 */

const obtenerPerfil = async (

  req,

  res

) => {

  try {

    const idUsuario = Number(

      req.usuario?.id_usuario

    );



    if (

      !Number.isInteger(

        idUsuario

      ) ||

      idUsuario <= 0

    ) {

      return res

        .status(401)

        .json({

          mensaje:

            "No se pudo identificar al usuario",

        });

    }



    const [rows] =

      await pool.query(

        `

        SELECT

          id_usuario,

          nombre,

          email,

          telefono,

          avatar,

          rol,

          estado,

          es_premium,

          fecha_inicio_premium,

          fecha_fin_premium,

          proveedor_auth

        FROM usuarios

        WHERE id_usuario = ?

        LIMIT 1

        `,

        [idUsuario]

      );



    if (rows.length === 0) {

      return res

        .status(404)

        .json({

          mensaje:

            "Usuario no encontrado",

        });

    }



    return res

      .status(200)

      .json(

        formatearUsuario(

          rows[0]

        )

      );

  } catch (error) {

    console.error(

      "Error al obtener perfil:",

      error

    );



    return res

      .status(500)

      .json({

        mensaje:

          "Error interno del servidor",

      });

  }

};



/* =====================================================

   ACTUALIZAR PERFIL

===================================================== */



/**

 * Actualiza la información del perfil.

 */

const actualizarPerfil = async (

  req,

  res

) => {

  try {

    const idUsuario = Number(

      req.usuario?.id_usuario

    );



    const nombre =

      limpiarTexto(

        req.body?.nombre

      );



    const email =

      normalizarEmail(

        req.body?.email

      );



    const telefono =

      limpiarTexto(

        req.body?.telefono

      );



    if (

      !Number.isInteger(

        idUsuario

      ) ||

      idUsuario <= 0

    ) {

      return res

        .status(401)

        .json({

          mensaje:

            "No se pudo identificar al usuario",

        });

    }



    if (!nombre || !email) {

      return res

        .status(400)

        .json({

          mensaje:

            "Nombre y correo son obligatorios",

        });

    }



    const errorNombre = validarNombre(nombre);
    if (errorNombre) {
      return res.status(400).json({ mensaje: errorNombre });
    }



    if (

      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(

        email

      )

    ) {

      return res

        .status(400)

        .json({

          mensaje:

            "El correo electrónico no es válido",

        });

    }



    if (

      telefono &&

      !/^[0-9+\-\s()]{7,20}$/.test(

        telefono

      )

    ) {

      return res

        .status(400)

        .json({

          mensaje:

            "El número de teléfono no es válido",

        });

    }



    const [emailExistente] =

      await pool.query(

        `

        SELECT

          id_usuario

        FROM usuarios

        WHERE

          email = ?

          AND id_usuario != ?

        LIMIT 1

        `,

        [

          email,

          idUsuario,

        ]

      );



    if (

      emailExistente.length > 0

    ) {

      return res

        .status(409)

        .json({

          mensaje:

            "Ese correo ya está en uso",

        });

    }



    if (telefono) {

      const [telefonoExistente] =

        await pool.query(

          `

          SELECT

            id_usuario

          FROM usuarios

          WHERE

            telefono = ?

            AND id_usuario != ?

          LIMIT 1

          `,

          [

            telefono,

            idUsuario,

          ]

        );



      if (

        telefonoExistente.length >

        0

      ) {

        return res

          .status(409)

          .json({

            mensaje:

              "Ese teléfono ya está en uso",

          });

      }

    }



    await pool.query(

      `

      UPDATE usuarios

      SET

        nombre = ?,

        email = ?,

        telefono = ?,

        updated_at = NOW()

      WHERE id_usuario = ?

      `,

      [

        nombre,

        email,

        telefono || null,

        idUsuario,

      ]

    );



    const [rows] =

      await pool.query(

        `

        SELECT

          id_usuario,

          nombre,

          email,

          telefono,

          avatar,

          rol,

          estado,

          es_premium,

          fecha_inicio_premium,

          fecha_fin_premium,

          proveedor_auth

        FROM usuarios

        WHERE id_usuario = ?

        LIMIT 1

        `,

        [idUsuario]

      );



    if (rows.length === 0) {

      return res

        .status(404)

        .json({

          mensaje:

            "Usuario no encontrado",

        });

    }



    return res

      .status(200)

      .json({

        mensaje:

          "Perfil actualizado correctamente",



        usuario:

          formatearUsuario(

            rows[0]

          ),

      });

  } catch (error) {

    console.error(

      "Error al actualizar perfil:",

      error

    );



    if (

      error.code ===

      "ER_DUP_ENTRY"

    ) {

      return res

        .status(409)

        .json({

          mensaje:

            "El correo o teléfono ya se encuentra registrado",

        });

    }



    return res

      .status(500)

      .json({

        mensaje:

          "Error interno del servidor",

      });

  }

};



/* =====================================================

   CAMBIAR CONTRASEÑA

===================================================== */



/**

 * Cambia la contraseña de una cuenta local.

 */

const cambiarPassword = async (

  req,

  res

) => {

  try {

    const idUsuario = Number(

      req.usuario?.id_usuario

    );



    const passwordActual =

      typeof req.body

        ?.passwordActual ===

      "string"

        ? req.body.passwordActual

        : "";



    const passwordNuevo =

      typeof req.body

        ?.passwordNuevo ===

      "string"

        ? req.body.passwordNuevo

        : "";



    if (

      !Number.isInteger(

        idUsuario

      ) ||

      idUsuario <= 0

    ) {

      return res

        .status(401)

        .json({

          mensaje:

            "No se pudo identificar al usuario",

        });

    }



    if (

      !passwordActual ||

      !passwordNuevo

    ) {

      return res

        .status(400)

        .json({

          mensaje:

            "La contraseña actual y la nueva son obligatorias",

        });

    }



    if (

      passwordNuevo.length < 6

    ) {

      return res

        .status(400)

        .json({

          mensaje:

            "La nueva contraseña debe tener al menos 6 caracteres",

        });

    }



    const [rows] =

      await pool.query(

        `

        SELECT

          password,

          proveedor_auth

        FROM usuarios

        WHERE id_usuario = ?

        LIMIT 1

        `,

        [idUsuario]

      );



    if (rows.length === 0) {

      return res

        .status(404)

        .json({

          mensaje:

            "Usuario no encontrado",

        });

    }



    if (!rows[0].password) {

      return res

        .status(400)

        .json({

          mensaje:

            "Tu cuenta utiliza Google y todavía no tiene una contraseña local.",

        });

    }



    const passwordValida =

      await bcrypt.compare(

        passwordActual,

        rows[0].password

      );



    if (!passwordValida) {

      return res

        .status(401)

        .json({

          mensaje:

            "La contraseña actual no es correcta",

        });

    }



    const passwordHash =

      await bcrypt.hash(

        passwordNuevo,

        10

      );



    await pool.query(

      `

      UPDATE usuarios

      SET

        password = ?,

        updated_at = NOW()

      WHERE id_usuario = ?

      `,

      [

        passwordHash,

        idUsuario,

      ]

    );



    return res

      .status(200)

      .json({

        mensaje:

          "Contraseña actualizada correctamente",

      });

  } catch (error) {

    console.error(

      "Error al cambiar contraseña:",

      error

    );



    return res

      .status(500)

      .json({

        mensaje:

          "Error interno del servidor",

      });

  }

};



/* =====================================================

   AVATAR

===================================================== */



/**

 * Sube o reemplaza el avatar del usuario.

 */

const subirAvatar = async (

  req,

  res

) => {

  try {

    const idUsuario = Number(

      req.usuario?.id_usuario

    );



    if (

      !Number.isInteger(

        idUsuario

      ) ||

      idUsuario <= 0

    ) {

      return res

        .status(401)

        .json({

          mensaje:

            "No se pudo identificar al usuario",

        });

    }



    if (!req.file) {

      return res

        .status(400)

        .json({

          mensaje:

            "Debes seleccionar una imagen",

        });

    }



    const avatar =

      req.file.filename;



    await pool.query(

      `

      UPDATE usuarios

      SET

        avatar = ?,

        updated_at = NOW()

      WHERE id_usuario = ?

      `,

      [

        avatar,

        idUsuario,

      ]

    );



    const [rows] =

      await pool.query(

        `

        SELECT

          id_usuario,

          nombre,

          email,

          telefono,

          avatar,

          rol,

          estado,

          es_premium,

          fecha_inicio_premium,

          fecha_fin_premium,

          proveedor_auth

        FROM usuarios

        WHERE id_usuario = ?

        LIMIT 1

        `,

        [idUsuario]

      );



    if (rows.length === 0) {

      return res

        .status(404)

        .json({

          mensaje:

            "Usuario no encontrado",

        });

    }



    return res

      .status(200)

      .json({

        mensaje:

          "Avatar actualizado correctamente",



        usuario:

          formatearUsuario(

            rows[0]

          ),

      });

  } catch (error) {

    console.error(

      "Error al subir avatar:",

      error

    );



    return res

      .status(500)

      .json({

        mensaje:

          "Error interno del servidor",

      });

  }

};



/* =====================================================

   RECUPERAR CONTRASEÑA

===================================================== */



/**

 * Envía el enlace para restablecer la contraseña.

 */

const forgotPassword = async (req, res) => {

  try {

    const email = normalizarEmail(

      req.body?.email

    );



    if (!email) {

      return res

        .status(400)

        .json({

          mensaje:

            "El correo es obligatorio",

        });

    }



    const [rows] = await pool.query(

      `

        SELECT

          id_usuario,

          nombre,

          email

        FROM usuarios

        WHERE email = ?

        LIMIT 1

      `,

      [email]

    );



    if (rows.length === 0) {

      return res

        .status(404)

        .json({

          mensaje:

            "No existe una cuenta con ese correo",

        });

    }



    const usuario = rows[0];



    const token = crypto

      .randomBytes(32)

      .toString("hex");



    const expiresAt = new Date(

      Date.now() + 15 * 60 * 1000

    );



    await pool.query(

      `

        INSERT INTO password_resets (

          id_usuario,

          token,

          expires_at

        )

        VALUES (?, ?, ?)

      `,

      [

        usuario.id_usuario,

        token,

        expiresAt,

      ]

    );



    const frontendUrl = String(

      process.env.FRONTEND_URL || ""

    ).replace(/\/+$/, "");



    if (!frontendUrl) {

      return res

        .status(500)

        .json({

          mensaje:

            "FRONTEND_URL no está configurado",

        });

    }



    const resetLink =

      `${frontendUrl}/reset-password/${token}`;



    const { data, error } =

      await resend.emails.send({

        from:

      "Yolia <no-reply@yolia.net>",



        to: [usuario.email],



        subject:

          "Restablece tu contraseña - Yolia",



        html: `

          <div

            style="

              font-family: Arial, sans-serif;

              color: #214c37;

              max-width: 600px;

              margin: auto;

              padding: 24px;

            "

          >

            <h2>

              Restablecer contraseña

            </h2>



            <p>

              Hola ${usuario.nombre},

              recibimos una solicitud para

              cambiar tu contraseña de Yolia.

            </p>



            <p>

              Haz clic en el siguiente botón:

            </p>



            <p>

              <a

                href="${resetLink}"

                style="

                  display: inline-block;

                  background: #2f6f4f;

                  color: white;

                  padding: 12px 18px;

                  border-radius: 8px;

                  text-decoration: none;

                  font-weight: bold;

                "

              >

                Restablecer contraseña

              </a>

            </p>



            <p>

              O copia este enlace en tu navegador:

            </p>



            <p>

              ${resetLink}

            </p>



            <p>

              Este enlace expirará en

              15 minutos.

            </p>



            <p>

              Si no solicitaste este cambio,

              puedes ignorar este correo.

            </p>



            <hr

              style="

                border: none;

                border-top: 1px solid #ddd;

                margin-top: 30px;

              "

            />



            <p

              style="

                color: #777;

                font-size: 12px;

              "

            >

              Yolia - Plantas medicinales

            </p>

          </div>

        `,

      });



    if (error) {

      console.error(

        "Error de Resend:",

        error

      );



      throw new Error(

        error.message ||

          "No fue posible enviar el correo"

      );

    }



    console.log(

      "Correo de recuperación enviado:",

      data?.id

    );



    return res

      .status(200)

      .json({

        mensaje:

          "Te enviamos un enlace para restablecer tu contraseña al correo registrado.",

      });

  } catch (error) {

    console.error(

      "Error en forgotPassword:",

      error

    );



    return res

      .status(500)

      .json({

        mensaje:

          "Error interno del servidor",

      });

  }

};

/* =====================================================

   RESTABLECER CONTRASEÑA

===================================================== */



/**

 * Restablece la contraseña mediante token.

 */

const resetPassword = async (

  req,

  res

) => {

  let connection;



  let transaccionIniciada =

    false;



  try {

    const token =

      limpiarTexto(

        req.body?.token

      );



    const password =

      typeof req.body?.password ===

      "string"

        ? req.body.password

        : "";



    if (!token || !password) {

      return res

        .status(400)

        .json({

          mensaje:

            "Token y nueva contraseña son obligatorios",

        });

    }



    if (password.length < 6) {

      return res

        .status(400)

        .json({

          mensaje:

            "La nueva contraseña debe tener al menos 6 caracteres",

        });

    }



    connection =

      await pool.getConnection();



    await connection

      .beginTransaction();



    transaccionIniciada =

      true;



    const [rows] =

      await connection.query(

        `

        SELECT

          id_reset,

          id_usuario,

          expires_at,

          used

        FROM password_resets

        WHERE token = ?

        LIMIT 1

        FOR UPDATE

        `,

        [token]

      );



    if (rows.length === 0) {

      await connection.rollback();



      transaccionIniciada =

        false;



      return res

        .status(400)

        .json({

          mensaje:

            "Token inválido",

        });

    }



    const reset = rows[0];



    if (

      Number(reset.used) === 1

    ) {

      await connection.rollback();



      transaccionIniciada =

        false;



      return res

        .status(400)

        .json({

          mensaje:

            "Este enlace ya fue utilizado",

        });

    }



    if (

      new Date(

        reset.expires_at

      ).getTime() <

      Date.now()

    ) {

      await connection.rollback();



      transaccionIniciada =

        false;



      return res

        .status(400)

        .json({

          mensaje:

            "El enlace ya expiró",

        });

    }



    const passwordHash =

      await bcrypt.hash(

        password,

        10

      );



    await connection.query(

      `

      UPDATE usuarios

      SET

        password = ?,

        proveedor_auth =

          CASE

            WHEN proveedor_auth = 'google'

              THEN 'google'

            ELSE 'local'

          END,

        updated_at = NOW()

      WHERE id_usuario = ?

      `,

      [

        passwordHash,

        reset.id_usuario,

      ]

    );



    await connection.query(

      `

      UPDATE password_resets

      SET used = 1

      WHERE id_reset = ?

      `,

      [reset.id_reset]

    );



    await connection.commit();



    transaccionIniciada =

      false;



    return res

      .status(200)

      .json({

        mensaje:

          "Contraseña actualizada correctamente",

      });

  } catch (error) {

    if (

      connection &&

      transaccionIniciada

    ) {

      try {

        await connection.rollback();

      } catch (rollbackError) {

        console.error(

          "Error al revertir restablecimiento:",

          rollbackError

        );

      }

    }



    console.error(

      "Error en resetPassword:",

      error

    );



    return res

      .status(500)

      .json({

        mensaje:

          "Error interno del servidor",

      });

  } finally {

    if (connection) {

      connection.release();

    }

  }

};



/* =====================================================

   EXPORTACIONES

===================================================== */



module.exports = {

  registrarUsuario,

  loginUsuario,

  loginGoogle,

  obtenerPerfil,

  actualizarPerfil,

  cambiarPassword,

  subirAvatar,

  forgotPassword,

  resetPassword,

};
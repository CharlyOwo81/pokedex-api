import 'dotenv/config'; 
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import sequelize from './config/database.js'; // Conexión MySQL
import Team from './models/Team.js'; // Modelo Team
import teamsRouter from './routes/teams.js';
import errorHandler from './middleware/errorHandler.js';
import cors from 'cors'; // <-- Importa el paquete CORS

// ... (otros imports)

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares de Seguridad y Base ---
app.use(helmet());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
app.use(express.json());
app.use(cors()); // <-- Usa el middleware CORS

// 🎯 SOLUCIÓN CORS: Configura para aceptar peticiones desde tu frontend
const corsOptions = {
    // Permite peticiones SOLO desde el origen de tu Live Server
    origin: 'http://127.0.0.1:5500', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
};

app.use(cors(corsOptions)); // <-- Usa el middleware CORS con tus opciones

// --- Rutas ---

// 1. Servir el Frontend (Opcional, pero útil)
// app.use(express.static(path.resolve(path.dirname(''), 'public')));

// 2. Rutas de la API (El corazón de tu asignación)
app.use('/teams', teamsRouter);

// --- Sincronizar Modelos e Iniciar Servidor ---
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexión a la base de datos MySQL establecida con éxito.');
        
        await Team.sync(); 
        console.log('✅ Modelo Team sincronizado con MySQL.');

        app.listen(PORT, () => {
            console.log(`🌸 PokeDex API corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Error al iniciar el servidor o conectar la DB:', error.message);
        process.exit(1); 
    }
}

// Middlewares finales de error
app.use((req, res, next) => {
    res.status(404).json({ message: `Ruta ${req.originalUrl} no encontrada.` });
});
app.use(errorHandler);

startServer();
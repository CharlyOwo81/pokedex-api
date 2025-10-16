// models/Team.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { nanoid } from 'nanoid';

const Team = sequelize.define('Team', {
    id: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
        defaultValue: () => nanoid(), // Genera un ID único al crear
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    // Almacenamos los miembros como un string JSON en la base de datos
    members: {
        type: DataTypes.TEXT, 
        allowNull: false,
        get() {
            // Getter: convierte el string JSON de vuelta a un array de JS
            const rawValue = this.getDataValue('members');
            return rawValue ? JSON.parse(rawValue) : [];
        },
        set(val) {
            // Setter: convierte el array de JS a un string JSON para guardar
            this.setDataValue('members', JSON.stringify(val));
        },
    },
}, {
    // Nombre de la tabla
    tableName: 'teams',
});

export default Team;
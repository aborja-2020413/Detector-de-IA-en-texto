import { Schema, model } from 'mongoose'

const detectionSchema = new Schema(
    {
        text: {
            type: String,
            required: [true, 'Text to analyze is required'],
            trim: true
        },
        result: {
            type: String,
            enum: ['HUMAN', 'AI', 'UNCERTAIN'],
            required: [true, 'Detection result is required']
        },
        score: {
            type: Number, // Porcentaje de probabilidad
            required: true
        },
        method: {
            type: String,
            enum: ['LOCAL', 'EXTERNAL'],
            default: 'LOCAL'
        },
        user: { // Relación opcional por si quieres saber quién hizo la consulta
            type: Schema.Types.ObjectId,
            ref: 'Admin'
        }
    },
    {
        timestamps: true
    }
)

export default model('Detection', detectionSchema)
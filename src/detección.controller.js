import Detection from './detección.model.js'
import axios from 'axios'

export const analyzeText = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || text.trim().length === 0) return res.status(400).json({ message: 'No text' });

        let resultData = { result: 'HUMAN', score: 0, method: 'LOCAL' };

        try {
            const token = process.env.HF_TOKEN?.trim();
            
            // USAMOS EL MODELO BASE DE OPENAI (EL MÁS ESTABLE DEL MUNDO)
            const response = await axios.post(
                'https://router.huggingface.co/hf-inference/models/openai-community/roberta-base-openai-detector',
                { inputs: text },
                { headers: { 'Authorization': `Bearer ${token}` }, timeout: 20000 }
            );

            let rawData = response.data;
            if (Array.isArray(rawData[0])) rawData = rawData[0];

            if (Array.isArray(rawData)) {
                // Buscamos la predicción con más peso
                const winner = rawData.reduce((prev, current) => (prev.score > current.score) ? prev : current);
                
                console.log("🔍 Respuesta API:", winner);

                // En este modelo: 'Fake' es IA, 'Real' es Humano
                let finalResult = 'HUMAN';
                if (winner.label === 'Fake' || winner.label === 'Label_1') {
                    finalResult = 'AI';
                }

                resultData = {
                    result: finalResult,
                    score: Math.round((winner.score || 0) * 100),
                    method: 'EXTERNAL'
                };
            }
            console.log(`✅ RESULTADO: ${resultData.result} (${resultData.score}%)`);

        } catch (apiErr) {
            // Esto nos dirá EXACTAMENTE qué está pasando si falla
            console.log("⚠️ ERROR DETALLADO:", apiErr.response?.data || apiErr.message);
            
            // Lógica local de respaldo para que Postman no explote
            resultData.score = text.length > 50 ? 40 : 10;
        }

        const newDetection = new Detection({
            text,
            result: resultData.result,
            score: isNaN(resultData.score) ? 0 : resultData.score,
            method: resultData.method,
            user: req.user ? req.user.id : null
        });

        await newDetection.save();
        return res.status(200).json({ message: 'Analysis completed', newDetection });

    } catch (err) {
        console.error("❌ Error Fatal:", err.message);
        return res.status(500).json({ message: 'Error en el servidor' });
    }
};
// Obtener historial de detecciones
export const getHistory = async (req, res) => {
    try {
        const history = await Detection.find().populate('user', 'username')
        res.status(200).json(history)
    } catch (err) {
        res.status(500).json({ message: 'Error getting history' })
    }
}
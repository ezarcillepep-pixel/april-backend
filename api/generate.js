export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { mainImage, backgroundImage } = req.body;

    if (!mainImage || !backgroundImage) {
      return res.status(400).json({
        error: "Kedua foto wajib dikirim."
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Gunakan foto pertama sebagai subjek utama dan foto kedua sebagai background. Gabungkan keduanya secara natural. Pertahankan subjek utama dan sesuaikan pencahayaan, warna, ukuran, serta perspektif agar hasil terlihat realistis."
                },
                {
                  inline_data: {
                    mime_type: "image/jpeg",
                    data: mainImage
                  }
                },
                {
                  inline_data: {
                    mime_type: "image/jpeg",
                    data: backgroundImage
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseModalities: ["TEXT", "IMAGE"]
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    return res.status(200).json(data);

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
}

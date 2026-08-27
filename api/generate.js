export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Metode tidak diizinkan"
    });
  }

  try {
    const { mainImage, backgroundImage } = req.body || {};

    if (!mainImage || !backgroundImage) {
      return res.status(400).json({
        error: "Kedua foto wajib dikirim."
      });
    }

    const result = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                text: "Edit gambar menggunakan dua foto yang diberikan. Foto pertama adalah subjek utama. Foto kedua adalah background baru. Tempatkan subjek utama ke background kedua secara natural. Pertahankan identitas dan bentuk subjek utama. Sesuaikan pencahayaan, warna, ukuran, bayangan, dan perspektif agar hasil terlihat realistis. Hasilkan gambar final."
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
          }],
          generationConfig: {
            responseModalities: ["TEXT", "IMAGE"]
          }
        })
      }
    );

    const data = await result.json();

    if (!result.ok) {
      return res.status(result.status).json({
        error: data.error?.message || "Gemini API gagal."
      });
    }

    const parts = data.candidates?.[0]?.content?.parts || [];

    const imagePart = parts.find(
      part => part.inlineData
    );

    if (!imagePart) {
      return res.status(500).json({
        error: "Gemini tidak mengembalikan gambar."
      });
    }

    return res.status(200).json({
      image: imagePart.inlineData
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
      }

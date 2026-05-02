# Crop Disease .NET 8 Web API

This project is a .NET 8 backend for crop disease prediction.

## Included

- ASP.NET Core 8 Web API with Swagger.
- SQL Server + EF Core code-first database.
- Uploaded image storage in SQL Server as `varbinary(max)`.
- Prediction history with model name, confidence, label, scores, and care data.
- Disease/care seed data aligned to the trained model label mapping.
- ONNX Runtime inference for a converted model.

## Model

The existing trained model is:

`../crop_disease_detection/models/crop_disease_model.h5`

.NET cannot directly run this Keras `.h5` file inside the API. Export it to ONNX, then place it here:

`Models/crop_disease_model.onnx`

From the `CropDisease.Api` folder:

```powershell
python -m pip install tensorflow tf2onnx
python Tools/export_keras_to_onnx.py
```

If the Keras model cannot be exported, train a new image classifier with ML.NET Model Builder or an ML.NET console trainer using:

`../crop_disease_detection/dataset/train`

Keep the label order consistent with:

`../crop_disease_detection/models/label_mapping.json`

## Database

Default connection string:

```json
"Server=(localdb)\\MSSQLLocalDB;Database=CropDiseaseDb;Trusted_Connection=True;TrustServerCertificate=True"
```

Create or update the database:

```powershell
dotnet ef database update
```

## Run

```powershell
dotnet run
```

Useful endpoints:

- `GET /api/model/status`
- `GET /api/diseases`
- `POST /api/predictions` with multipart form field `image`
- `GET /api/predictions/{id}`
- `GET /api/predictions/{uploadedImageId}/image`

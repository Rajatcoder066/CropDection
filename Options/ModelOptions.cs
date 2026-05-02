namespace CropDisease.Api.Options;

public sealed class ModelOptions
{
    public const string SectionName = "Model";

    public string OnnxModelPath { get; set; } = "Models/crop_disease_model.onnx";

    public string LabelMappingPath { get; set; } = "../crop_disease_detection/models/label_mapping.json";

    public int ImageWidth { get; set; } = 150;

    public int ImageHeight { get; set; } = 150;
}

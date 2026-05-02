using System.Text.Json;
using CropDisease.Api.Data;
using CropDisease.Api.Options;
using Microsoft.Extensions.Options;
using Microsoft.ML.OnnxRuntime;
using Microsoft.ML.OnnxRuntime.Tensors;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Processing;

namespace CropDisease.Api.Services;

public sealed class OnnxCropDiseasePredictionService : IModelPredictionService, IDisposable
{
    private readonly InferenceSession? _session;
    private readonly ModelOptions _options;
    private readonly IReadOnlyDictionary<int, string> _labels;
    private readonly string _modelPath;

    public OnnxCropDiseasePredictionService(
        IOptions<ModelOptions> options,
        IWebHostEnvironment environment,
        ILogger<OnnxCropDiseasePredictionService> logger)
    {
        _options = options.Value;
        _modelPath = ResolvePath(environment.ContentRootPath, _options.OnnxModelPath);
        _labels = LoadLabels(ResolvePath(environment.ContentRootPath, _options.LabelMappingPath));

        if (File.Exists(_modelPath))
        {
            _session = new InferenceSession(_modelPath);
        }
        else
        {
            logger.LogWarning("ONNX model was not found at {ModelPath}. Export the Keras .h5 model before calling prediction endpoints.", _modelPath);
        }
    }

    public async Task<PredictionResult> PredictAsync(Stream imageStream, CancellationToken cancellationToken)
    {
        if (_session is null)
        {
            throw new FileNotFoundException("ONNX model is not available. Export crop_disease_model.h5 to CropDisease.Api/Models/crop_disease_model.onnx first.", _modelPath);
        }

        using var image = await Image.LoadAsync<Rgb24>(imageStream, cancellationToken);
        image.Mutate(context => context.Resize(_options.ImageWidth, _options.ImageHeight));

        var input = _session.InputMetadata.First();
        var tensor = CreateTensor(image, input.Value.Dimensions);
        using var results = _session.Run([NamedOnnxValue.CreateFromTensor(input.Key, tensor)]);

        var scores = results.First().AsEnumerable<float>().ToArray();
        var bestIndex = Array.IndexOf(scores, scores.Max());
        var label = _labels.TryGetValue(bestIndex, out var mappedLabel) ? mappedLabel : $"Class_{bestIndex}";
        var namedScores = scores
            .Select((score, index) => new { Label = _labels.TryGetValue(index, out var value) ? value : $"Class_{index}", Score = score })
            .ToDictionary(item => item.Label, item => item.Score);

        return new PredictionResult(label, scores[bestIndex], namedScores, Path.GetFileName(_modelPath));
    }

    public void Dispose() => _session?.Dispose();

    private DenseTensor<float> CreateTensor(Image<Rgb24> image, IReadOnlyList<int> dimensions)
    {
        var isNchw = dimensions.Count == 4 && dimensions[1] == 3;
        var shape = isNchw
            ? new[] { 1, 3, _options.ImageHeight, _options.ImageWidth }
            : [1, _options.ImageHeight, _options.ImageWidth, 3];
        var tensor = new DenseTensor<float>(shape);

        image.ProcessPixelRows(accessor =>
        {
            for (var y = 0; y < accessor.Height; y++)
            {
                var row = accessor.GetRowSpan(y);
                for (var x = 0; x < row.Length; x++)
                {
                    var pixel = row[x];
                    if (isNchw)
                    {
                        tensor[0, 0, y, x] = pixel.R / 255f;
                        tensor[0, 1, y, x] = pixel.G / 255f;
                        tensor[0, 2, y, x] = pixel.B / 255f;
                    }
                    else
                    {
                        tensor[0, y, x, 0] = pixel.R / 255f;
                        tensor[0, y, x, 1] = pixel.G / 255f;
                        tensor[0, y, x, 2] = pixel.B / 255f;
                    }
                }
            }
        });

        return tensor;
    }

    private static IReadOnlyDictionary<int, string> LoadLabels(string path)
    {
        if (!File.Exists(path))
        {
            return DiseaseSeed.All.ToDictionary(disease => disease.Id - 1, disease => disease.Label);
        }

        var json = File.ReadAllText(path);
        var labels = JsonSerializer.Deserialize<Dictionary<string, string>>(json) ?? [];
        return labels.ToDictionary(pair => int.Parse(pair.Key), pair => pair.Value);
    }

    private static string ResolvePath(string contentRoot, string path) =>
        Path.GetFullPath(Path.IsPathRooted(path) ? path : Path.Combine(contentRoot, path));
}

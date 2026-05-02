using CropDisease.Api.Options;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace CropDisease.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ModelController(IOptions<ModelOptions> options, IWebHostEnvironment environment) : ControllerBase
{
    [HttpGet("status")]
    public IActionResult Status()
    {
        var modelPath = Path.GetFullPath(Path.Combine(environment.ContentRootPath, options.Value.OnnxModelPath));
        var labelPath = Path.GetFullPath(Path.Combine(environment.ContentRootPath, options.Value.LabelMappingPath));

        return Ok(new
        {
            ExpectedOnnxModel = modelPath,
            OnnxModelExists = System.IO.File.Exists(modelPath),
            LabelMapping = labelPath,
            LabelMappingExists = System.IO.File.Exists(labelPath),
            H5ModelNote = "The existing Keras .h5 model must be exported to ONNX before .NET can use it for direct inference."
        });
    }
}

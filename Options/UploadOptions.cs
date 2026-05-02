namespace CropDisease.Api.Options;

public sealed class UploadOptions
{
    public const string SectionName = "Uploads";

    public long MaxBytes { get; set; } = 10 * 1024 * 1024;

    public string[] AllowedContentTypes { get; set; } =
    [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];
}

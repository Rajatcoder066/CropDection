namespace CropDisease.Api.Options;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "CropDisease.Api";

    public string Audience { get; set; } = "CropDisease.Client";

    public string Secret { get; set; } = "change-this-development-secret-key-to-at-least-32-characters";

    public int ExpirationMinutes { get; set; } = 120;
}

using CropDisease.Api.Models;

namespace CropDisease.Api.Services;

public interface IJwtTokenService
{
    string CreateToken(AppUser user);
}

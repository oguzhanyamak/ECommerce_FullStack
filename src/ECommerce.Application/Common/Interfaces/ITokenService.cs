using ECommerce.Domain.Entities;

namespace ECommerce.Application.Common.Interfaces;

public interface ITokenService
{
    Task<(string accessToken, string refreshToken)> GenerateTokensAsync(AppUser user, IList<string> roles);
    string GenerateRefreshToken();
    bool ValidateRefreshToken(string refreshToken, out string userId);
}
using ECommerce.Application.Common.Interfaces;
using ECommerce.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace ECommerce.Infrastructure.Services;

public sealed class UserRefreshTokenStore : IUserRefreshTokenStore
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;

    public UserRefreshTokenStore(ApplicationDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task SaveAsync(string userId, string refreshToken, CancellationToken cancellationToken = default)
    {
        var expiryDays = _configuration.GetValue("JwtSettings:RefreshTokenExpirationDays", 7);
        var expiry = DateTime.UtcNow.AddDays(expiryDays);

        var affected = await _context.Users
            .Where(user => user.Id == userId)
            .ExecuteUpdateAsync(
                setters => setters
                    .SetProperty(user => user.RefreshToken, refreshToken)
                    .SetProperty(user => user.RefreshTokenExpiryTime, expiry),
                cancellationToken);

        if (affected == 0)
        {
            throw new InvalidOperationException("User not found.");
        }
    }
}

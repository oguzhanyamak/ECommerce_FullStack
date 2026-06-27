namespace ECommerce.Application.Common.Interfaces;

public interface IUserRefreshTokenStore
{
    Task SaveAsync(string userId, string refreshToken, CancellationToken cancellationToken = default);
}

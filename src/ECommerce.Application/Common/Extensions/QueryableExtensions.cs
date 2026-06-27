using ECommerce.Domain.Common;

namespace ECommerce.Application.Common.Extensions;

public static class QueryableExtensions
{
    public static IQueryable<T> NotDeleted<T>(this IQueryable<T> query) where T : BaseEntity =>
        query.Where(e => !e.IsDeleted);
}

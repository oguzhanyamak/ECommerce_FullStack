using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.VariantValues;

public sealed record VariantValueDto(Guid Id, Guid VariantTypeId, string Value);

public sealed record GetVariantValuesQuery(Guid? VariantTypeId) : IRequest<IReadOnlyList<VariantValueDto>>;

public sealed class GetVariantValuesQueryHandler : IRequestHandler<GetVariantValuesQuery, IReadOnlyList<VariantValueDto>>
{
    private readonly IApplicationDbContext _context;
    public GetVariantValuesQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<VariantValueDto>> Handle(GetVariantValuesQuery request, CancellationToken cancellationToken)
    {
        var query = _context.VariantValues.NotDeleted().AsQueryable();
        if (request.VariantTypeId.HasValue)
            query = query.Where(v => v.VariantTypeId == request.VariantTypeId);

        return await query
            .Select(v => new VariantValueDto(v.Id, v.VariantTypeId, v.Value))
            .ToListAsync(cancellationToken);
    }
}

public sealed record CreateVariantValueCommand(Guid VariantTypeId, string Value) : IRequest<Guid>;

public sealed class CreateVariantValueCommandValidator : AbstractValidator<CreateVariantValueCommand>
{
    public CreateVariantValueCommandValidator() => RuleFor(x => x.Value).NotEmpty().MaximumLength(100);
}

public sealed class CreateVariantValueCommandHandler : IRequestHandler<CreateVariantValueCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateVariantValueCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<Guid> Handle(CreateVariantValueCommand request, CancellationToken cancellationToken)
    {
        if (!await _context.VariantTypes.NotDeleted().AnyAsync(v => v.Id == request.VariantTypeId, cancellationToken))
            throw new NotFoundException(nameof(VariantType), request.VariantTypeId);

        var value = new VariantValue(request.VariantTypeId, request.Value);
        _context.VariantValues.Add(value);
        await _context.SaveChangesAsync(cancellationToken);
        return value.Id;
    }
}

public sealed record UpdateVariantValueCommand(Guid Id, string Value) : IRequest;

public sealed class UpdateVariantValueCommandHandler : IRequestHandler<UpdateVariantValueCommand>
{
    private readonly IApplicationDbContext _context;
    public UpdateVariantValueCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateVariantValueCommand request, CancellationToken cancellationToken)
    {
        var value = await _context.VariantValues.NotDeleted()
            .FirstOrDefaultAsync(v => v.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(VariantValue), request.Id);

        value.Update(request.Value);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record DeleteVariantValueCommand(Guid Id) : IRequest;

public sealed class DeleteVariantValueCommandHandler : IRequestHandler<DeleteVariantValueCommand>
{
    private readonly IApplicationDbContext _context;
    public DeleteVariantValueCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(DeleteVariantValueCommand request, CancellationToken cancellationToken)
    {
        var value = await _context.VariantValues.NotDeleted()
            .FirstOrDefaultAsync(v => v.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(VariantValue), request.Id);

        value.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}

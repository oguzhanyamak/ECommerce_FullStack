using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.VariantTypes;

public sealed record VariantTypeDto(Guid Id, string Name);

public sealed record GetVariantTypesQuery : IRequest<IReadOnlyList<VariantTypeDto>>;

public sealed class GetVariantTypesQueryHandler : IRequestHandler<GetVariantTypesQuery, IReadOnlyList<VariantTypeDto>>
{
    private readonly IApplicationDbContext _context;
    public GetVariantTypesQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<VariantTypeDto>> Handle(GetVariantTypesQuery request, CancellationToken cancellationToken) =>
        await _context.VariantTypes.NotDeleted()
            .OrderBy(v => v.Name)
            .Select(v => new VariantTypeDto(v.Id, v.Name))
            .ToListAsync(cancellationToken);
}

public sealed record CreateVariantTypeCommand(string Name) : IRequest<Guid>;

public sealed class CreateVariantTypeCommandValidator : AbstractValidator<CreateVariantTypeCommand>
{
    public CreateVariantTypeCommandValidator() => RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
}

public sealed class CreateVariantTypeCommandHandler : IRequestHandler<CreateVariantTypeCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateVariantTypeCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<Guid> Handle(CreateVariantTypeCommand request, CancellationToken cancellationToken)
    {
        var type = new VariantType(request.Name);
        _context.VariantTypes.Add(type);
        await _context.SaveChangesAsync(cancellationToken);
        return type.Id;
    }
}

public sealed record UpdateVariantTypeCommand(Guid Id, string Name) : IRequest;

public sealed class UpdateVariantTypeCommandHandler : IRequestHandler<UpdateVariantTypeCommand>
{
    private readonly IApplicationDbContext _context;
    public UpdateVariantTypeCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateVariantTypeCommand request, CancellationToken cancellationToken)
    {
        var type = await _context.VariantTypes.NotDeleted()
            .FirstOrDefaultAsync(v => v.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(VariantType), request.Id);

        type.Update(request.Name);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record DeleteVariantTypeCommand(Guid Id) : IRequest;

public sealed class DeleteVariantTypeCommandHandler : IRequestHandler<DeleteVariantTypeCommand>
{
    private readonly IApplicationDbContext _context;
    public DeleteVariantTypeCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(DeleteVariantTypeCommand request, CancellationToken cancellationToken)
    {
        var type = await _context.VariantTypes.NotDeleted()
            .FirstOrDefaultAsync(v => v.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(VariantType), request.Id);

        type.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}

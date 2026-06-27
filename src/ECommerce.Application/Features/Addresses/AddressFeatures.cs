using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Addresses;

public sealed record AddressDto(
    Guid Id, string UserId, string Title, string FullName, string Phone,
    string City, string District, string Street, string ZipCode, string FullAddress, bool IsDefault);

public sealed record GetAddressesQuery(string? UserId) : IRequest<IReadOnlyList<AddressDto>>;

public sealed class GetAddressesQueryHandler : IRequestHandler<GetAddressesQuery, IReadOnlyList<AddressDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public GetAddressesQueryHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<AddressDto>> Handle(GetAddressesQuery request, CancellationToken cancellationToken)
    {
        var userId = ResolveUserId(request.UserId);
        return await _context.Addresses.NotDeleted()
            .Where(a => a.UserId == userId)
            .Select(a => new AddressDto(a.Id, a.UserId, a.Title, a.FullName, a.Phone, a.City, a.District, a.Street, a.ZipCode, a.FullAddress, a.IsDefault))
            .ToListAsync(cancellationToken);
    }

    private string ResolveUserId(string? requestedUserId)
    {
        if (_currentUser.IsInRole(Roles.Admin) && !string.IsNullOrWhiteSpace(requestedUserId))
            return requestedUserId;

        return _currentUser.UserId ?? throw new ForbiddenException();
    }
}

public sealed record CreateAddressCommand(
    string Title, string FullName, string Phone, string City, string District,
    string Street, string ZipCode, string FullAddress, bool IsDefault) : IRequest<Guid>;

public sealed class CreateAddressCommandValidator : AbstractValidator<CreateAddressCommand>
{
    public CreateAddressCommandValidator()
    {
        RuleFor(x => x.Title).NotEmpty();
        RuleFor(x => x.FullName).NotEmpty();
        RuleFor(x => x.Phone).NotEmpty();
        RuleFor(x => x.City).NotEmpty();
        RuleFor(x => x.FullAddress).NotEmpty();
    }
}

public sealed class CreateAddressCommandHandler : IRequestHandler<CreateAddressCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public CreateAddressCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateAddressCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        if (request.IsDefault)
        {
            var existing = await _context.Addresses.NotDeleted()
                .Where(a => a.UserId == userId && a.IsDefault)
                .ToListAsync(cancellationToken);
            foreach (var addr in existing)
                addr.Update(addr.Title, addr.FullName, addr.Phone, addr.City, addr.District, addr.Street, addr.ZipCode, addr.FullAddress, false);
        }

        var address = new Address(userId, request.Title, request.FullName, request.Phone,
            request.City, request.District, request.Street, request.ZipCode, request.FullAddress, request.IsDefault);
        _context.Addresses.Add(address);
        await _context.SaveChangesAsync(cancellationToken);
        return address.Id;
    }
}

public sealed record UpdateAddressCommand(
    Guid Id, string Title, string FullName, string Phone, string City, string District,
    string Street, string ZipCode, string FullAddress, bool IsDefault) : IRequest;

public sealed class UpdateAddressCommandHandler : IRequestHandler<UpdateAddressCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public UpdateAddressCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(UpdateAddressCommand request, CancellationToken cancellationToken)
    {
        var address = await GetOwnedAddressAsync(request.Id, cancellationToken);
        address.Update(request.Title, request.FullName, request.Phone, request.City,
            request.District, request.Street, request.ZipCode, request.FullAddress, request.IsDefault);
        await _context.SaveChangesAsync(cancellationToken);
    }

    private async Task<Address> GetOwnedAddressAsync(Guid id, CancellationToken cancellationToken)
    {
        var address = await _context.Addresses.NotDeleted()
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken)
            ?? throw new NotFoundException(nameof(Address), id);

        if (!_currentUser.IsInRole(Roles.Admin) && address.UserId != _currentUser.UserId)
            throw new ForbiddenException();

        return address;
    }
}

public sealed record DeleteAddressCommand(Guid Id) : IRequest;

public sealed class DeleteAddressCommandHandler : IRequestHandler<DeleteAddressCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public DeleteAddressCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(DeleteAddressCommand request, CancellationToken cancellationToken)
    {
        var address = await _context.Addresses.NotDeleted()
            .FirstOrDefaultAsync(a => a.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Address), request.Id);

        if (!_currentUser.IsInRole(Roles.Admin) && address.UserId != _currentUser.UserId)
            throw new ForbiddenException();

        address.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}

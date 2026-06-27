using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class Address : BaseEntity
{
    public string UserId { get; private set; }
    public string Title { get; private set; }
    public string FullName { get; private set; }
    public string Phone { get; private set; }
    public string City { get; private set; }
    public string District { get; private set; }
    public string Street { get; private set; }
    public string ZipCode { get; private set; }
    public string FullAddress { get; private set; }
    public bool IsDefault { get; private set; }

    private Address() { }

    public Address(string userId, string title, string fullName, string phone,
        string city, string district, string street, string zipCode, string fullAddress, bool isDefault)
    {
        UserId = userId;
        Title = title;
        FullName = fullName;
        Phone = phone;
        City = city;
        District = district;
        Street = street;
        ZipCode = zipCode;
        FullAddress = fullAddress;
        IsDefault = isDefault;
    }

    public void Update(string title, string fullName, string phone, string city,
        string district, string street, string zipCode, string fullAddress, bool isDefault)
    {
        Title = title;
        FullName = fullName;
        Phone = phone;
        City = city;
        District = district;
        Street = street;
        ZipCode = zipCode;
        FullAddress = fullAddress;
        IsDefault = isDefault;
        UpdatedDate = DateTime.UtcNow;
    }

    public void SetAsDefault()
    {
        IsDefault = true;
        UpdatedDate = DateTime.UtcNow;
    }
}
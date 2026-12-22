export default interface Users{
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
}

// public int Id { get; set; }
// public string Username { get; set; } = null!;
// public string FirstName { get; set; } = null!;
// public string LastName { get; set; } = null!;
// public string Email { get; set; } = null!;
// public string PasswordHash { get; set; } = null!;
// public DateTime CreatedAt { get; set; }
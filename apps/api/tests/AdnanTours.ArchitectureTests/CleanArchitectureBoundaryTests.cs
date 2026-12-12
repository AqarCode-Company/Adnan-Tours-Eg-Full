using AdnanTours.Domain.Entities;
using Xunit;

namespace AdnanTours.ArchitectureTests;

public sealed class CleanArchitectureBoundaryTests
{
    [Fact]
    public void Domain_Assembly_Must_Not_Depend_On_Infrastructure_Or_EfCore()
    {
        var domainAssembly = typeof(Inquiry).Assembly;
        var references = domainAssembly.GetReferencedAssemblies().Select(a => a.Name).ToList();

        Assert.DoesNotContain(references, r => r is not null && r.Contains("Infrastructure", StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(references, r => r is not null && r.Contains("EntityFrameworkCore", StringComparison.OrdinalIgnoreCase));
    }
}

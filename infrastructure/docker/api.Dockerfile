FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY AdnanTours.sln ./
COPY src/AdnanTours.Domain/AdnanTours.Domain.csproj src/AdnanTours.Domain/
COPY src/AdnanTours.Contracts/AdnanTours.Contracts.csproj src/AdnanTours.Contracts/
COPY src/AdnanTours.Application/AdnanTours.Application.csproj src/AdnanTours.Application/
COPY src/AdnanTours.Infrastructure/AdnanTours.Infrastructure.csproj src/AdnanTours.Infrastructure/
COPY src/AdnanTours.Api/AdnanTours.Api.csproj src/AdnanTours.Api/
RUN dotnet restore src/AdnanTours.Api/AdnanTours.Api.csproj

COPY . .
RUN dotnet publish src/AdnanTours.Api/AdnanTours.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:5080
EXPOSE 5080
ENTRYPOINT ["dotnet", "AdnanTours.Api.dll"]

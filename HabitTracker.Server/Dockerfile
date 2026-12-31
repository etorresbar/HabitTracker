# build

FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src

COPY HabitTracker.Server/HabitTracker.Server.csproj HabitTracker.Server/
RUN dotnet restore HabitTracker.Server/HabitTracker.Server.csproj

COPY HabitTracker.Server/ HabitTracker.Server/
RUN dotnet publish HabitTracker.Server/HabitTracker.Server.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS runtime
WORKDIR /app
COPY --from=build /app .

EXPOSE 8080
USER $APP_UID
ENTRYPOINT [ "dotnet", "HabitTracker.Server.dll" ]
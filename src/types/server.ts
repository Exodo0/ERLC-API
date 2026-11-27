export type PlayerReference = `${string}:${number}` | `${string}:${string}`;

export type PlayerPermission =
  | "Normal"
  | "Server Administrator"
  | "Server Owner"
  | "Server Moderator"
  | (string & {});

export interface PlayerLocation {
  LocationX: number;
  LocationZ: number;
  PostalCode: string;
  StreetName: string;
  BuildingNumber: string;
}

export interface ServerPlayer {
  Team: string;
  Player: PlayerReference;
  Callsign: string | null;
  Location: PlayerLocation;
  Permission: PlayerPermission;
  WantedStars: number;
}

export interface ServerStaff {
  Admins: Record<string, string>;
  Mods: Record<string, string>;
  Helpers: Record<string, string>;
}

export interface JoinLog {
  Join: boolean;
  Timestamp: number;
  Player: PlayerReference;
}

export interface KillLog {
  Killed: PlayerReference;
  Timestamp: number;
  Killer: PlayerReference;
}

export interface CommandLog {
  Player: PlayerReference;
  Timestamp: number;
  Command: string;
}

export interface ModeratorCall {
  Caller: PlayerReference;
  Moderator: PlayerReference | null;
  Timestamp: number;
}

export interface EmergencyCall {
  Team: string;
  Caller: number;
  Players: number[];
  Position: [number, number];
  StartedAt: number;
  CallNumber: number;
  Description: string;
  PositionDescriptor: string;
}

export interface SpawnedVehicle {
  Name: string;
  Owner: string;
  Plate: string;
  Texture: string | null;
  ColorHex: string;
  ColorName: string;
}

export interface ServerInfo {
  Name: string;
  OwnerId: number;
  CoOwnerIds: number[];
  CurrentPlayers: number;
  MaxPlayers: number;
  JoinKey: string;
  AccVerifiedReq: string;
  TeamBalance: boolean;
}

export interface ServerIncludeData {
  Players: ServerPlayer[];
  Staff: ServerStaff;
  JoinLogs: JoinLog[];
  Queue: number[];
  KillLogs: KillLog[];
  CommandLogs: CommandLog[];
  ModCalls: ModeratorCall[];
  EmergencyCalls: EmergencyCall[];
  Vehicles: SpawnedVehicle[];
}

export type ServerInclude =
  | "players"
  | "staff"
  | "joinLogs"
  | "queue"
  | "killLogs"
  | "commandLogs"
  | "modCalls"
  | "emergencyCalls"
  | "vehicles";

type IncludedFields<I extends readonly ServerInclude[]> = ("players" extends I[number]
  ? Pick<ServerIncludeData, "Players">
  : unknown) &
  ("staff" extends I[number] ? Pick<ServerIncludeData, "Staff"> : unknown) &
  ("joinLogs" extends I[number] ? Pick<ServerIncludeData, "JoinLogs"> : unknown) &
  ("queue" extends I[number] ? Pick<ServerIncludeData, "Queue"> : unknown) &
  ("killLogs" extends I[number] ? Pick<ServerIncludeData, "KillLogs"> : unknown) &
  ("commandLogs" extends I[number] ? Pick<ServerIncludeData, "CommandLogs"> : unknown) &
  ("modCalls" extends I[number] ? Pick<ServerIncludeData, "ModCalls"> : unknown) &
  ("emergencyCalls" extends I[number] ? Pick<ServerIncludeData, "EmergencyCalls"> : unknown) &
  ("vehicles" extends I[number] ? Pick<ServerIncludeData, "Vehicles"> : unknown);

export type ServerResponse<I extends readonly ServerInclude[] = readonly []> = ServerInfo &
  IncludedFields<I>;

export type ServerBans = Record<string, string>;

export interface CommandResult {
  message: string;
  commandId?: string;
}

export interface FetchServerOptions<I extends readonly ServerInclude[] = readonly []> {
  /** Optional v2 data sets to include in the consolidated response. */
  include?: I;
  /** AbortSignal used to cancel this request. */
  signal?: AbortSignal;
  /** Override the client's GET cache for this request. `true` uses the default TTL. */
  cache?: boolean | number;
}

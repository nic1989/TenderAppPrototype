import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class AgentQueryDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(3)
    message: string;
}   
import mongoose, { Document, Schema } from 'mongoose';

// ============================================
// MODELO DE USUARIO
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 07: Autenticación JWT
// Semana 10: Avatar en Cloudinary + reset de contraseña
// ============================================

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: 'user' | 'admin';
  refreshToken?: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  resetPasswordToken?: string;
  resetPasswordTokenExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'El email es requerido'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'La contraseña es requerida'],
      select: false, // nunca se devuelve en queries por defecto
    },
    name: {
      type: String,
      required: [true, 'El nombre es requerido'],
      trim: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    refreshToken: {
      type: String,
      select: false, // nunca se devuelve por defecto
    },
    // Semana 10: avatar almacenado en Cloudinary
    avatarUrl: {
      type: String,
    },
    avatarPublicId: {
      type: String,
      select: false,
    },
    // Semana 10: token temporal de reset de contraseña (1 hora)
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordTokenExpiresAt: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUser>('User', userSchema);

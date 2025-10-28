import api from '../api/axiosConfig';

export const usuarioService = {
    // Implementación del método usado en GruposPequenosPage.jsx
    async getUsuariosPorRol(rolNombre) {
        try {
            // Llama al nuevo endpoint del backend
            const response = await api.get(`/users/rol/${rolNombre}`);
            return response.data;
        } catch (error) {
            console.error('Error al obtener usuarios por rol:', error);
            throw error;
        }
    },

    // Si hubiera más métodos de usuario, se añadirían aquí.
};
import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaPlus, FaEdit, FaTrashAlt, FaSearch, FaSpinner, FaMapMarkerAlt, FaCalendar, FaGraduationCap, FaClock, FaSync, FaTimes, FaInfoCircle, FaUsers } from 'react-icons/fa';
import { crudService } from '../../services/crudService';
import { formatDate, formatDateTime } from '../../utils/helpers';
import './admin-global3.css';

const eventoGeneralService = crudService('eventos-generales');
const programaService = crudService('programas');

const EventosGeneralesPage = () => {
    const [eventos, setEventos] = useState([]);
    const [filteredEventos, setFilteredEventos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentEvento, setCurrentEvento] = useState(null);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadEventos();
    }, []);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredEventos(eventos);
        } else {
            const filtered = eventos.filter(evento =>
                evento.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                evento.lugar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                evento.descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                evento.cicloAcademico?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                evento.programaNombre?.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredEventos(filtered);
        }
    }, [searchTerm, eventos]);

    const loadEventos = async () => {
        try {
            setLoading(true);
            const data = await eventoGeneralService.findAll();
            setEventos(data);
            setFilteredEventos(data);
            setError(null);
        } catch (err) {
            console.error('Error cargando eventos:', err);
            setError('Error al cargar eventos generales: ' + (err.message || 'Verifique la conexión'));
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (formData) => {
        try {
            formData.programaId = parseInt(formData.programaId, 10);

            if (!formData.idEventoGeneral) {
                formData.estado = 'ACTIVO';
            }

            if (formData.idEventoGeneral) {
                await eventoGeneralService.update(formData.idEventoGeneral, formData);
            } else {
                await eventoGeneralService.save(formData);
            }
            setIsModalOpen(false);
            setError(null);
            loadEventos();
        } catch (err) {
            console.error('Error completo al guardar:', err);
            setError('Error al guardar el evento: ' +
                (err.response?.data?.message || 'Verifique los datos e intente nuevamente.'));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que deseas eliminar este evento?')) {
            try {
                await eventoGeneralService.delete(id);
                loadEventos();
            } catch (err) {
                setError('Error al eliminar el evento: ' + (err.message || ''));
            }
        }
    };

    const openCreateModal = () => {
        setCurrentEvento({
            nombre: '',
            descripcion: '',
            lugar: '',
            fechaInicio: '',
            fechaFin: '',
            cicloAcademico: '',
            programaId: '',
        });
        setIsModalOpen(true);
    };

    const openEditModal = (evento) => {
        setCurrentEvento({
            ...evento,
            programaId: evento.programaId ? String(evento.programaId) : '',
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentEvento(null);
    };

    const renderCards = () => {
        if (filteredEventos.length === 0) {
            return (
                <div className="empty-state">
                    <FaCalendarAlt className="empty-icon" />
                    <h3>No hay eventos generales</h3>
                    <p>
                        {searchTerm
                            ? 'No se encontraron eventos que coincidan con tu búsqueda.'
                            : 'Comienza creando tu primer evento general.'
                        }
                    </p>
                    {!searchTerm && (
                        <button onClick={openCreateModal} className="btn-primary">
                            <FaPlus /> Crear Primer Evento
                        </button>
                    )}
                </div>
            );
        }

        return (
            <div className="cards-grid">
                {filteredEventos.map((evento) => (
                    <div key={evento.idEventoGeneral} className="evento-card">
                        <div className="card-header">
                            <div className="card-title">
                                <FaCalendarAlt className="card-icon" />
                                <h3>{evento.nombre}</h3>
                            </div>
                            <div className="card-actions">
                                <button
                                    className="btn-action btn-edit"
                                    onClick={() => openEditModal(evento)}
                                    title="Editar evento"
                                >
                                    <FaEdit />
                                </button>
                                <button
                                    className="btn-action btn-delete"
                                    onClick={() => handleDelete(evento.idEventoGeneral)}
                                    title="Eliminar evento"
                                >
                                    <FaTrashAlt />
                                </button>
                            </div>
                        </div>

                        <div className="card-content">
                            {evento.descripcion && (
                                <div className="card-description">
                                    <FaInfoCircle className="description-icon" />
                                    <p>{evento.descripcion}</p>
                                </div>
                            )}

                            <div className="card-details">
                                <div className="detail-item">
                                    <FaMapMarkerAlt className="detail-icon" />
                                    <div className="detail-info">
                                        <span className="detail-label">Lugar:</span>
                                        <span className="detail-value">{evento.lugar || 'No especificado'}</span>
                                    </div>
                                </div>

                                <div className="detail-item">
                                    <FaCalendar className="detail-icon" />
                                    <div className="detail-info">
                                        <span className="detail-label">Fechas:</span>
                                        <span className="detail-value">
                                            {formatDate(evento.fechaInicio)} - {formatDate(evento.fechaFin)}
                                        </span>
                                    </div>
                                </div>

                                <div className="detail-item">
                                    <FaGraduationCap className="detail-icon" />
                                    <div className="detail-info">
                                        <span className="detail-label">Ciclo:</span>
                                        <span className="detail-value">{evento.cicloAcademico || 'No especificado'}</span>
                                    </div>
                                </div>

                                <div className="detail-item">
                                    <FaUsers className="detail-icon" />
                                    <div className="detail-info">
                                        <span className="detail-label">Programa:</span>
                                        <span className="detail-value">{evento.programaNombre || 'No asignado'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card-stats">
                            <div className="stat-item">
                                <div className="stat-icon date">
                                    <FaCalendar />
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{formatDate(evento.createdAt)}</span>
                                    <span className="stat-label">Creado</span>
                                </div>
                            </div>
                            <div className="stat-item">
                                <div className={`stat-icon status ${evento.estado?.toLowerCase() || 'activo'}`}>
                                    <FaClock />
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{evento.estado || 'ACTIVO'}</span>
                                    <span className="stat-label">Estado</span>
                                </div>
                            </div>
                        </div>

                    </div>
                ))}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="dashboard-page">
                <FaCalendarAlt className="spinner" /> Cargando eventos...
            </div>
        );
    }

    return (
        <div className="import-excel-container">
            <div className="page-header">
                <div className="header-title">
                    <FaCalendarAlt className="page-icon" />
                    <div>
                        <h1>Eventos Generales</h1>
                        <p>Gestión de eventos principales y sus detalles.</p>
                    </div>
                </div>
                <div className="header-actions">
                    <button onClick={openCreateModal} className="btn-export">
                        <FaPlus /> Crear Nuevo Evento
                    </button>
                    <button onClick={loadEventos} className="btn-secondary" title="Recargar">
                        <FaSync />
                    </button>
                </div>
            </div>

            {error && <div className="login-error">{error}</div>}

            <div className="import-card">
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2>Eventos Generales ({filteredEventos.length})</h2>
                    <div className="input-wrapper" style={{ width: '300px' }}>
                        <FaSearch style={{ position: 'absolute', left: '16px' }} />
                        <input
                            type="text"
                            placeholder="Buscar evento..."
                            style={{ paddingLeft: '40px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {renderCards()}
            </div>

            {isModalOpen && (
                <EventoGeneralForm
                    evento={currentEvento}
                    onClose={closeModal}
                    onSave={handleSave}
                />
            )}
        </div>
    );
};

const EventoGeneralForm = ({ evento, onClose, onSave }) => {
    const [formData, setFormData] = useState(evento);
    const [programas, setProgramas] = useState([]);
    const [loadingProgramas, setLoadingProgramas] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProgramas = async () => {
            try {
                const data = await programaService.findAll();
                setProgramas(data);
            } catch (err) {
                console.error('Error al cargar programas:', err);
                setError('Error al cargar programas');
            } finally {
                setLoadingProgramas(false);
            }
        };
        fetchProgramas();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validaciones
        if (!formData.nombre || !formData.fechaInicio || !formData.fechaFin || !formData.cicloAcademico || !formData.programaId) {
            setError('Todos los campos marcados con * son requeridos');
            return;
        }

        if (new Date(formData.fechaFin) < new Date(formData.fechaInicio)) {
            setError('La fecha fin no puede ser anterior a la fecha inicio');
            return;
        }

        onSave(formData);
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>{evento.idEventoGeneral ? 'Editar Evento General' : 'Crear Evento General'}</h2>
                    <button type="button" onClick={onClose} className="close-button">
                        <FaTimes />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-body">
                    {error && <div className="login-error">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="nombre">Nombre del Evento *</label>
                        <input
                            type="text"
                            id="nombre"
                            name="nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            required
                            placeholder="Ej: Semana de Ingeniería 2024"
                            maxLength="100"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="lugar">Lugar</label>
                        <input
                            type="text"
                            id="lugar"
                            name="lugar"
                            value={formData.lugar || ''}
                            onChange={handleChange}
                            placeholder="Ej: Auditorio Principal"
                            maxLength="200"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="fechaInicio">Fecha Inicio *</label>
                            <input
                                type="date"
                                id="fechaInicio"
                                name="fechaInicio"
                                value={formData.fechaInicio}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="fechaFin">Fecha Fin *</label>
                            <input
                                type="date"
                                id="fechaFin"
                                name="fechaFin"
                                value={formData.fechaFin}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="cicloAcademico">Ciclo Académico *</label>
                        <input
                            type="text"
                            id="cicloAcademico"
                            name="cicloAcademico"
                            value={formData.cicloAcademico || ''}
                            onChange={handleChange}
                            required
                            placeholder="Ej: 2024-II"
                            maxLength="20"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="programaId">Programa de Estudio *</label>
                        {loadingProgramas ? (
                            <div className="form-select-loading">
                                <FaSpinner className="spinner" /> Cargando programas...
                            </div>
                        ) : (
                            <select
                                id="programaId"
                                name="programaId"
                                value={formData.programaId}
                                onChange={handleChange}
                                className="form-select modal-select"
                                required
                            >
                                <option value="">Seleccione un programa</option>
                                {programas.map(p => (
                                    <option key={p.idPrograma} value={p.idPrograma}>
                                        {p.nombre}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="descripcion">Descripción</label>
                        <textarea
                            id="descripcion"
                            name="descripcion"
                            value={formData.descripcion || ''}
                            onChange={handleChange}
                            placeholder="Descripción opcional del evento..."
                            rows="3"
                            maxLength="500"
                        />
                        <small className="form-help">Máximo 500 caracteres</small>
                    </div>
                </form>

                <div className="modal-footer">
                    <button type="submit" onClick={handleSubmit} className="btn-primary">
                        {evento.idEventoGeneral ? 'Guardar Cambios' : 'Crear Evento'}
                    </button>
                    <button type="button" onClick={onClose} className="btn-secondary">
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EventosGeneralesPage;
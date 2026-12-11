package br.cefetmg.quadrafacil.repository;
import java.util.List;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import br.cefetmg.quadrafacil.model.Favorito;

@Repository
public interface FavoritoRepository extends JpaRepository<Favorito, String> {
    @Query("SELECT f.quadraId FROM Favorito f WHERE f.usuarioId = :usuarioId")
    List<String> listarIds(@Param("usuarioId") String usuarioId);
    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO quadra_favorita (id_favorito, usuario_id, quadra_id)
        VALUES (:id, :usuarioId, :quadraId)
        ON CONFLICT (usuario_id, quadra_id) DO NOTHING
        """, nativeQuery = true)
    void favoritar(@Param("id") String id, @Param("usuarioId") String usuarioId, @Param("quadraId") String quadraId);
    @Modifying
    @Transactional
    @Query("DELETE FROM Favorito f WHERE f.usuarioId = :usuarioId AND f.quadraId = :quadraId")
    void desfavoritar(@Param("usuarioId") String usuarioId, @Param("quadraId") String quadraId);
}

package br.cefetmg.quadrafacil.model;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "quadra_favorita", uniqueConstraints = @UniqueConstraint(columnNames = {"usuario_id", "quadra_id"}))
public class Favorito {
    @Id
    @Column(name = "id_favorito")
    private String idFavorito;
    @Column(name = "usuario_id", nullable = false)
    private String usuarioId;
    @Column(name = "quadra_id", nullable = false)
    private String quadraId;
}

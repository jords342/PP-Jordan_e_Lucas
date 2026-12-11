package br.cefetmg.quadrafacil.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Embeddable
public class Equipamento {

    @Column(nullable = false)
    private String idEquipamento;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(nullable = false)
    private boolean incluso;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal precoAluguel = BigDecimal.ZERO;

}
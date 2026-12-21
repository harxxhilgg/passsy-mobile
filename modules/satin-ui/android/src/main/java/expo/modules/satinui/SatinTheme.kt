package expo.modules.satinui

import android.os.Build
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

val SatinSans = FontFamily(
  Font(R.font.inter_regular, FontWeight.Normal),
  Font(R.font.inter_medium, FontWeight.Medium),
  Font(R.font.inter_semibold, FontWeight.SemiBold),
  Font(R.font.inter_bold, FontWeight.Bold),
)

val SatinDisplay = FontFamily(
  Font(R.font.bricolage_grotesque_regular, FontWeight.Normal),
  Font(R.font.bricolage_grotesque_semibold, FontWeight.SemiBold),
  Font(R.font.bricolage_grotesque_bold, FontWeight.Bold),
)

val SatinMono = FontFamily(
  Font(R.font.jetbrains_mono_regular, FontWeight.Normal),
  Font(R.font.jetbrains_mono_medium, FontWeight.Medium),
  Font(R.font.jetbrains_mono_semibold, FontWeight.SemiBold),
)

fun groupedItemShape(index: Int, count: Int): RoundedCornerShape {
  if (count <= 1) return RoundedCornerShape(20.dp)
  return when (index) {
    0 -> RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp, bottomStart = 5.dp, bottomEnd = 5.dp)
    count - 1 -> RoundedCornerShape(topStart = 5.dp, topEnd = 5.dp, bottomStart = 20.dp, bottomEnd = 20.dp)
    else -> RoundedCornerShape(5.dp)
  }
}

@Composable
fun resolveDynamicColorScheme(isDark: Boolean, useDynamic: Boolean): ColorScheme {
  val context = LocalContext.current
  return if (useDynamic && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
    if (isDark) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
  } else {
    if (isDark) {
      darkColorScheme(
        primary = Color(0xFFE5E5EA),
        onPrimary = Color(0xFF101010),
        primaryContainer = Color(0xFF26262B),
        onPrimaryContainer = Color(0xFFF4F4F5),
        background = Color(0xFF0A0A0C),
        surface = Color(0xFF0A0A0C),
        surfaceContainer = Color(0xFF161618),
        surfaceContainerHigh = Color(0xFF1F1F23),
        surfaceContainerHighest = Color(0xFF28282D),
        surfaceContainerLow = Color(0xFF111114),
        onSurface = Color(0xFFF4F4F5),
        onSurfaceVariant = Color(0xFF9E9EA6),
        outlineVariant = Color(0xFF26262B),
        error = Color(0xFFF2B8B5),
        onError = Color(0xFF601410),
      )
    } else {
      lightColorScheme(
        primary = Color(0xFF18181B),
        onPrimary = Color(0xFFFFFFFF),
        primaryContainer = Color(0xFFE4E4E9),
        onPrimaryContainer = Color(0xFF121214),
        background = Color(0xFFF5F5F7),
        surface = Color(0xFFF5F5F7),
        surfaceContainer = Color(0xFFFFFFFF),
        surfaceContainerHigh = Color(0xFFEAEAEF),
        surfaceContainerHighest = Color(0xFFDFDFE6),
        surfaceContainerLow = Color(0xFFEFEFF3),
        onSurface = Color(0xFF121214),
        onSurfaceVariant = Color(0xFF5B5B64),
        outlineVariant = Color(0xFFE2E2E8),
        error = Color(0xFFB3261E),
        onError = Color(0xFFFFFFFF),
      )
    }
  }
}

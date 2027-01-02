@file:OptIn(ExperimentalMaterial3Api::class, ExperimentalMaterial3ExpressiveApi::class)

package expo.modules.satinui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.MoreVert
import androidx.compose.material.icons.rounded.PushPin
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LoadingIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MenuDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.material3.pulltorefresh.PullToRefreshDefaults
import androidx.compose.material3.pulltorefresh.rememberPullToRefreshState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.SubcomposeAsyncImage

private val EaseOutCubic = CubicBezierEasing(0.33f, 1f, 0.68f, 1f)

/** Exact Lucide `Globe` icon path (24x24 viewport) so native rows match `VaultFavicon`. */
private val LucideGlobe: ImageVector by lazy {
  ImageVector.Builder(
    name = "LucideGlobe",
    defaultWidth = 24.dp,
    defaultHeight = 24.dp,
    viewportWidth = 24f,
    viewportHeight = 24f,
  ).apply {
    path(
      stroke = SolidColor(Color.Black),
      strokeLineWidth = 1.9f,
      strokeLineCap = StrokeCap.Round,
      strokeLineJoin = StrokeJoin.Round,
    ) {
      moveTo(22f, 12f)
      arcToRelative(10f, 10f, 0f, true, true, -20f, 0f)
      arcToRelative(10f, 10f, 0f, true, true, 20f, 0f)
      close()
    }
    path(
      stroke = SolidColor(Color.Black),
      strokeLineWidth = 1.9f,
      strokeLineCap = StrokeCap.Round,
      strokeLineJoin = StrokeJoin.Round,
    ) {
      moveTo(12f, 2f)
      arcToRelative(14.5f, 14.5f, 0f, false, false, 0f, 20f)
      arcToRelative(14.5f, 14.5f, 0f, false, false, 0f, -20f)
    }
    path(
      stroke = SolidColor(Color.Black),
      strokeLineWidth = 1.9f,
      strokeLineCap = StrokeCap.Round,
      strokeLineJoin = StrokeJoin.Round,
    ) {
      moveTo(2f, 12f)
      horizontalLineTo(22f)
    }
  }.build()
}

@Composable
fun SatinDockedSearchBarContent(
  placeholder: String,
  isDark: Boolean,
  useDynamic: Boolean,
  onQueryChange: (String) -> Unit,
) {
  val scheme = resolveDynamicColorScheme(isDark = isDark, useDynamic = useDynamic)
  val textFieldState = rememberTextFieldState()

  val containerColor = if (useDynamic) scheme.surfaceContainer else if (isDark) Color(0xFF161618) else Color(0xFFFFFFFF)
  val rimColor = if (useDynamic) scheme.outlineVariant else if (isDark) Color(0x1FFFFFFF) else Color(0x1A121214)

  LaunchedEffect(Unit) {
    snapshotFlow { textFieldState.text.toString() }
      .collect { onQueryChange(it) }
  }

  MaterialTheme(colorScheme = scheme) {
    Surface(
      shape = CircleShape,
      color = containerColor,
      tonalElevation = 0.dp,
      shadowElevation = 0.dp,
      modifier = Modifier
        .fillMaxSize()
        .border(1.dp, rimColor, CircleShape),
    ) {
      Row(
        modifier = Modifier
          .fillMaxSize()
          .padding(start = 16.dp, end = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Icon(
          imageVector = Icons.Rounded.Search,
          contentDescription = null,
          tint = scheme.onSurfaceVariant,
          modifier = Modifier.size(20.dp),
        )

        Spacer(modifier = Modifier.width(12.dp))

        Box(
          modifier = Modifier.weight(1f),
          contentAlignment = Alignment.CenterStart,
        ) {
          BasicTextField(
            state = textFieldState,
            lineLimits = TextFieldLineLimits.SingleLine,
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
            textStyle = TextStyle(
              color = scheme.onSurface,
              fontFamily = SatinSans,
              fontWeight = FontWeight.Normal,
              fontSize = 15.sp,
            ),
            cursorBrush = SolidColor(scheme.primary),
            modifier = Modifier.fillMaxWidth(),
            decorator = { innerTextField ->
              if (textFieldState.text.isEmpty()) {
                Text(
                  text = placeholder,
                  fontFamily = SatinSans,
                  fontWeight = FontWeight.Normal,
                  fontSize = 15.sp,
                  color = scheme.onSurfaceVariant,
                  maxLines = 1,
                  overflow = TextOverflow.Ellipsis,
                )
              }
              innerTextField()
            },
          )
        }

        if (textFieldState.text.isNotEmpty()) {
          IconButton(
            onClick = { textFieldState.clearText() },
            modifier = Modifier.size(40.dp),
          ) {
            Icon(
              imageVector = Icons.Rounded.Close,
              contentDescription = "Clear search",
              tint = scheme.onSurfaceVariant,
              modifier = Modifier.size(18.dp),
            )
          }
        } else {
          Spacer(modifier = Modifier.width(10.dp))
        }
      }
    }
  }
}

@Composable
fun SatinButtonContent(
  label: String,
  isDark: Boolean,
  useDynamic: Boolean,
  isDestructive: Boolean,
  isLoading: Boolean,
  disabled: Boolean,
  onPress: () -> Unit,
) {
  val scheme = resolveDynamicColorScheme(isDark = isDark, useDynamic = useDynamic)
  val interactionSource = remember { MutableInteractionSource() }
  val isPressed by interactionSource.collectIsPressedAsState()

  val scale by animateFloatAsState(
    targetValue = if (isPressed && !disabled && !isLoading) 0.98f else 1f,
    animationSpec = tween(durationMillis = if (isPressed) 90 else 140, easing = EaseOutCubic),
    label = "satinBtnScale",
  )
  val alpha by animateFloatAsState(
    targetValue = if (disabled && !isLoading) 0.55f else if (isPressed) 0.9f else 1f,
    animationSpec = tween(durationMillis = if (isPressed) 90 else 140, easing = EaseOutCubic),
    label = "satinBtnAlpha",
  )

  val gradientColors = when {
    isDestructive -> listOf(Color(0xFFB9383A), Color(0xFF831F22))
    useDynamic -> listOf(scheme.primary, scheme.primaryContainer)
    isDark -> listOf(Color(0xFFFFFFFF), Color(0xFF969696))
    else -> listOf(Color(0xFF555555), Color(0xFF0C0C0C))
  }
  val rimColor = when {
    isDestructive -> Color(0x47FFFFFF)
    useDynamic -> Color(0x4DFFFFFF)
    isDark -> Color(0xA6FFFFFF)
    else -> Color(0x3DFFFFFF)
  }
  val contentColor = when {
    isDestructive -> Color.White
    useDynamic -> scheme.onPrimary
    isDark -> Color(0xFF101010)
    else -> Color.White
  }

  MaterialTheme(colorScheme = scheme) {
    Surface(
      shape = CircleShape,
      color = Color.Transparent,
      modifier = Modifier
        .fillMaxWidth()
        .height(52.dp)
        .scale(scale)
        .alpha(alpha)
        .clip(CircleShape)
        .background(Brush.verticalGradient(gradientColors))
        .border(1.dp, rimColor, CircleShape)
        .clickable(
          interactionSource = interactionSource,
          indication = null,
          enabled = !disabled && !isLoading,
          onClick = onPress,
        ),
    ) {
      Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
        if (isLoading) {
          LoadingIndicator(
            color = contentColor,
            modifier = Modifier.size(22.dp),
          )
        } else {
          Text(
            text = label,
            color = contentColor,
            fontFamily = SatinSans,
            fontWeight = FontWeight.Medium,
            fontSize = 15.sp,
            letterSpacing = (-0.1).sp,
          )
        }
      }
    }
  }
}

@Composable
fun SatinSwitchContent(
  checked: Boolean,
  disabled: Boolean,
  isDark: Boolean,
  useDynamic: Boolean,
  onToggle: (Boolean) -> Unit,
) {
  val scheme = resolveDynamicColorScheme(isDark = isDark, useDynamic = useDynamic)
  val thumbOffset by animateDpAsState(
    targetValue = if (checked) 22.dp else 0.dp,
    animationSpec = tween(durationMillis = 160, easing = EaseOutCubic),
    label = "satinSwitchOffset",
  )

  val onGradient = when {
    useDynamic -> listOf(scheme.primary, scheme.primaryContainer)
    isDark -> listOf(Color(0xFFFFFFFF), Color(0xFF969696))
    else -> listOf(Color(0xFF555555), Color(0xFF0C0C0C))
  }
  val offTrack = if (isDark) Color(0xFF111114) else Color(0xFFE2E2E8)
  val trackBorder by animateColorAsState(
    targetValue = if (checked) Color(0x66FFFFFF) else if (isDark) Color(0x24FFFFFF) else Color(0x24121214),
    animationSpec = tween(160),
    label = "satinSwitchBorder",
  )
  val thumbBg = if (checked) {
    if (isDark && !useDynamic) Color(0xFF121215) else if (useDynamic) scheme.onPrimary else Color.White
  } else {
    if (isDark) Color(0xFF3A3A42) else Color.White
  }
  val iconTint = if (checked) {
    if (isDark && !useDynamic) Color(0xFFF4F4F5) else if (useDynamic) scheme.primary else Color(0xFF121214)
  } else {
    if (isDark) Color(0xFFE4E4E7) else Color(0xFF5B5B64)
  }

  val trackModifier = if (checked) {
    Modifier.background(Brush.verticalGradient(onGradient), CircleShape)
  } else {
    Modifier.background(offTrack, CircleShape)
  }

  Box(
    contentAlignment = Alignment.CenterStart,
    modifier = Modifier
      .size(width = 52.dp, height = 30.dp)
      .alpha(if (disabled) 0.5f else 1f)
      .clip(CircleShape)
      .then(trackModifier)
      .border(1.dp, trackBorder, CircleShape)
      .clickable(enabled = !disabled) { onToggle(!checked) }
      .padding(3.dp),
  ) {
    Box(
      contentAlignment = Alignment.Center,
      modifier = Modifier
        .offset(x = thumbOffset)
        .size(24.dp)
        .clip(CircleShape)
        .background(thumbBg),
    ) {
      Icon(
        imageVector = if (checked) Icons.Rounded.Check else Icons.Rounded.Close,
        contentDescription = null,
        tint = iconTint,
        modifier = Modifier.size(14.dp),
      )
    }
  }
}

@Composable
fun VaultListContent(
  state: VaultListState,
  onRefresh: () -> Unit,
  onPressRecord: (String) -> Unit,
  onPressGroup: (String) -> Unit,
  onTogglePin: (String) -> Unit,
  onEdit: (String) -> Unit,
  onDelete: (String) -> Unit,
) {
  val scheme = resolveDynamicColorScheme(isDark = state.isDark, useDynamic = state.useDynamic)
  val pullState = rememberPullToRefreshState()

  val cardBg = if (state.useDynamic) scheme.surfaceContainer else if (state.isDark) Color(0xFF161618) else Color(0xFFFFFFFF)
  val iconBg = if (state.useDynamic) scheme.surfaceContainerHigh else if (state.isDark) Color(0xFF1F1F23) else Color(0xFFEAEAEF)
  val rimColor = if (state.useDynamic) scheme.outlineVariant else if (state.isDark) Color(0x14FFFFFF) else Color(0x14121214)

  val pinned = remember(state.items) { state.items.filter { !it.isGroup && it.isPinned } }
  val unpinned = remember(state.items) { state.items.filter { it.isGroup || !it.isPinned } }

  MaterialTheme(colorScheme = scheme) {
    PullToRefreshBox(
      isRefreshing = state.isRefreshing,
      onRefresh = onRefresh,
      state = pullState,
      modifier = Modifier.fillMaxSize(),
      indicator = {
        PullToRefreshDefaults.LoadingIndicator(
          state = pullState,
          isRefreshing = state.isRefreshing,
          color = scheme.primary,
          containerColor = scheme.surfaceContainerHighest,
          modifier = Modifier.align(Alignment.TopCenter),
        )
      },
    ) {
      LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 112.dp),
        verticalArrangement = Arrangement.spacedBy(3.dp),
      ) {
        if (pinned.isNotEmpty()) {
          item(key = "__hdr_pinned__") {
            Text(
              text = "PINNED",
              color = scheme.onSurfaceVariant,
              fontFamily = SatinSans,
              fontWeight = FontWeight.SemiBold,
              fontSize = 11.sp,
              letterSpacing = 1.4.sp,
              modifier = Modifier
                .padding(start = 4.dp, top = 2.dp, bottom = 6.dp)
                .animateItem(),
            )
          }

          itemsIndexed(items = pinned, key = { _, item -> item.id }) { index, item ->
            VaultNativeRow(
              item = item,
              index = index,
              total = pinned.size,
              cardBg = cardBg,
              iconBg = iconBg,
              rimColor = rimColor,
              scheme = scheme,
              onPress = { onPressRecord(item.id) },
              onTogglePin = { onTogglePin(item.id) },
              onEdit = { onEdit(item.id) },
              onDelete = { onDelete(item.id) },
              modifier = Modifier.animateItem(),
            )
          }
        }

        if (pinned.isNotEmpty() && unpinned.isNotEmpty()) {
          item(key = "__hdr_accounts__") {
            Text(
              text = "ACCOUNTS",
              color = scheme.onSurfaceVariant,
              fontFamily = SatinSans,
              fontWeight = FontWeight.SemiBold,
              fontSize = 11.sp,
              letterSpacing = 1.4.sp,
              modifier = Modifier
                .padding(start = 4.dp, top = 14.dp, bottom = 6.dp)
                .animateItem(),
            )
          }
        }

        itemsIndexed(items = unpinned, key = { _, item -> if (item.isGroup) "grp-${item.id}" else item.id }) { index, item ->
          VaultNativeRow(
            item = item,
            index = index,
            total = unpinned.size,
            cardBg = cardBg,
            iconBg = iconBg,
            rimColor = rimColor,
            scheme = scheme,
            onPress = { if (item.isGroup) onPressGroup(item.id) else onPressRecord(item.id) },
            onTogglePin = { onTogglePin(item.id) },
            onEdit = { onEdit(item.id) },
            onDelete = { onDelete(item.id) },
            modifier = Modifier.animateItem(),
          )
        }
      }
    }
  }
}

@Composable
private fun VaultNativeRow(
  item: VaultItemRecord,
  index: Int,
  total: Int,
  cardBg: Color,
  iconBg: Color,
  rimColor: Color,
  scheme: androidx.compose.material3.ColorScheme,
  onPress: () -> Unit,
  onTogglePin: () -> Unit,
  onEdit: () -> Unit,
  onDelete: () -> Unit,
  modifier: Modifier = Modifier,
) {
  var menuOpen by remember { mutableStateOf(false) }
  val shape = groupedItemShape(index, total)

  Surface(
    onClick = onPress,
    shape = shape,
    color = cardBg,
    modifier = modifier
      .fillMaxWidth()
      .height(76.dp),
  ) {
    Row(
      modifier = Modifier
        .fillMaxSize()
        .padding(horizontal = 16.dp),
      horizontalArrangement = Arrangement.spacedBy(14.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      // 42dp Circular Favicon
      Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
          .size(42.dp)
          .clip(CircleShape)
          .background(scheme.background),
      ) {
        if (!item.faviconUrl.isNullOrBlank()) {
          SubcomposeAsyncImage(
            model = item.faviconUrl,
            contentDescription = item.site,
            contentScale = ContentScale.Fit,
            error = {
              Icon(
                imageVector = LucideGlobe,
                contentDescription = null,
                tint = scheme.onSurfaceVariant,
                modifier = Modifier.size(20.dp),
              )
            },
            modifier = Modifier
              .size(22.dp)
              .clip(CircleShape),
          )
        } else {
          Icon(
            imageVector = LucideGlobe,
            contentDescription = null,
            tint = scheme.onSurfaceVariant,
            modifier = Modifier.size(20.dp),
          )
        }
      }

      Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Row(
          horizontalArrangement = Arrangement.spacedBy(6.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Text(
            text = item.site,
            color = scheme.onSurface,
            fontFamily = SatinSans,
            fontWeight = FontWeight.Medium,
            fontSize = 15.sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
          )
          if (item.isPinned && !item.isGroup) {
            Icon(
              imageVector = Icons.Rounded.PushPin,
              contentDescription = "Pinned",
              tint = scheme.primary,
              modifier = Modifier.size(13.dp),
            )
          }
        }
        if (item.subtitle.isNotBlank()) {
          Text(
            text = item.subtitle,
            color = scheme.onSurfaceVariant,
            fontFamily = SatinSans,
            fontWeight = FontWeight.Normal,
            fontSize = 12.5.sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
          )
        }
      }

      if (item.isGroup) {
        Surface(
          shape = CircleShape,
          color = iconBg,
        ) {
          Text(
            text = "${item.count} accounts",
            color = scheme.onSurfaceVariant,
            fontFamily = SatinSans,
            fontWeight = FontWeight.Medium,
            fontSize = 11.5.sp,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
          )
        }
      } else {
        Box {
          IconButton(onClick = { menuOpen = true }, modifier = Modifier.size(40.dp)) {
            Icon(
              imageVector = Icons.Rounded.MoreVert,
              contentDescription = "More options",
              tint = scheme.onSurfaceVariant,
              modifier = Modifier.size(20.dp),
            )
          }

          DropdownMenu(
            expanded = menuOpen,
            onDismissRequest = { menuOpen = false },
            shape = RoundedCornerShape(18.dp),
            containerColor = scheme.surfaceContainerHigh,
            border = BorderStroke(1.dp, rimColor),
            modifier = Modifier.width(180.dp),
          ) {
            DropdownMenuItem(
              text = {
                Text(
                  text = if (item.isPinned) "Unpin" else "Pin",
                  fontFamily = SatinSans,
                  fontWeight = FontWeight.Medium,
                  fontSize = 14.5.sp,
                )
              },
              leadingIcon = {
                Icon(
                  imageVector = Icons.Rounded.PushPin,
                  contentDescription = null,
                  modifier = Modifier.size(18.dp),
                )
              },
              onClick = {
                menuOpen = false
                onTogglePin()
              },
            )
            DropdownMenuItem(
              text = {
                Text(
                  text = "Edit",
                  fontFamily = SatinSans,
                  fontWeight = FontWeight.Medium,
                  fontSize = 14.5.sp,
                )
              },
              leadingIcon = {
                Icon(
                  imageVector = Icons.Rounded.Edit,
                  contentDescription = null,
                  modifier = Modifier.size(18.dp),
                )
              },
              onClick = {
                menuOpen = false
                onEdit()
              },
            )
            DropdownMenuItem(
              text = {
                Text(
                  text = "Delete",
                  fontFamily = SatinSans,
                  fontWeight = FontWeight.Medium,
                  fontSize = 14.5.sp,
                )
              },
              leadingIcon = {
                Icon(
                  imageVector = Icons.Rounded.DeleteOutline,
                  contentDescription = null,
                  modifier = Modifier.size(18.dp),
                )
              },
              colors = MenuDefaults.itemColors(
                textColor = scheme.error,
                leadingIconColor = scheme.error,
              ),
              onClick = {
                menuOpen = false
                onDelete()
              },
            )
          }
        }
      }
    }
  }
}
